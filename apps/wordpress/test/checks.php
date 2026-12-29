<?php
/**
 * Runs inside WordPress with the plugin installed from the zip. See test/run.
 */

require '/wordpress/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/admin.php';

$failures = 0;

function check( string $name, bool $passed ): void {
	global $failures;
	$failures += $passed ? 0 : 1;
	echo ( $passed ? 'ok    ' : 'FAIL  ' ) . $name . "\n";
}

function save( array $input ): array {
	$GLOBALS['wp_settings_errors'] = array();
	update_option( QUIETJAR_OPTION, quietjar_sanitize_settings( $input ) );
	return get_settings_errors( QUIETJAR_OPTION );
}

function config_of( string $html ): ?array {
	$tags = new WP_HTML_Tag_Processor( $html );
	return $tags->next_tag( array( 'class_name' => 'quietjar-button' ) ) ? json_decode( $tags->get_attribute( 'data-quietjar' ), true ) : null;
}

function reset_scripts(): void {
	wp_dequeue_script( 'quietjar-widget' );
	wp_deregister_script( 'quietjar-widget' );
}

function footer_scripts(): string {
	ob_start();
	wp_print_footer_scripts();
	return ob_get_clean();
}

echo 'WordPress ' . get_bloginfo( 'version' ) . ', PHP ' . PHP_VERSION . "\n";
check( 'the plugin is active', is_plugin_active( 'quietjar/quietjar.php' ) );
check( 'the block is registered', WP_Block_Type_Registry::get_instance()->is_registered( 'quietjar/button' ) );

check( 'without a site key the shortcode prints nothing', '' === do_shortcode( '[quietjar]' ) );
check( 'without a site key no script loads', ! wp_script_is( 'quietjar-widget' ) );

$code = '<script>window.QuietJar = {"site":"qj_abc123","currency":"usd","labels":{"headline":"Fish \u003c/script> & chips","body":"One {brace}","action":"Give","icon":""},"style":{"color":"#0C6C3A","font":"serif"},"close":{"enabled":false,"after":"days","days":3},"donation":{"hideDays":14},"position":{"corner":"top-left"},"monthly":false,"goal":"qg_def456","goalReached":"show","api":"https://donate.example.com","minAmount":2};</script>' . "\n" . '<script src="https://donate.example.com/js/latest/quietjar.js" async></script>';
check( 'the dashboard code saves without errors', array() === save( array( 'code' => $code, 'floating' => '1', 'amounts' => '2, 4.5,x' ) ) );
$expected = array(
	'site'        => 'qj_abc123',
	'goal'        => 'qg_def456',
	'goalReached' => 'show',
	'position'    => array( 'corner' => 'top-left' ),
	'labels'      => array( 'headline' => 'Fish & chips', 'body' => 'One {brace}', 'action' => 'Give', 'icon' => '' ),
	'style'       => array( 'color' => '#0C6C3A', 'font' => 'serif' ),
	'currency'    => 'usd',
	'amounts'     => array( 2, 4.5 ),
	'minAmount'   => 2,
	'monthly'     => false,
	'close'       => array( 'enabled' => false, 'after' => 'days', 'days' => 3 ),
	'donation'    => array( 'hideDays' => 14 ),
	'api'         => 'https://donate.example.com',
);
$actual = json_decode( wp_json_encode( quietjar_config() ), true );
check( 'the dashboard code fills in every setting', $expected == $actual );
if ( $expected != $actual ) {
	var_export( $actual );
}
check( 'pasting keeps the floating button on', true === quietjar_settings()['floating'] );

$saved = get_option( QUIETJAR_OPTION );
check( 'saving the cleaned settings again changes nothing', quietjar_sanitize_settings( $saved ) === $saved );
check( 'code that is not from the dashboard is refused', 1 === count( save( array( 'code' => '<script>alert(1)</script>' ) ) ) && get_option( QUIETJAR_OPTION ) === $saved );
$bad = array( 'site' => 'qj_"><script>', 'goal' => 'x', 'color' => 'red;}', 'corner' => 'middle', 'server' => 'javascript:alert(1)', 'min_amount' => '-1' );
check( 'bad values are reported and keep the saved ones', 6 === count( save( array_merge( $saved, $bad ) ) ) && get_option( QUIETJAR_OPTION ) === $saved );

save( array( 'site' => 'qj_abc123', 'goal' => 'qg_def456', 'headline' => 'Default', 'monthly' => '1', 'close_enabled' => '1' ) );
$html = do_shortcode( '[quietjar goal="qg_other" headline="It\'s <b>\"us\"</b>" text="Text" button="Go"]' );
$config = config_of( $html );
check( 'the shortcode overrides the defaults', 'qg_other' === $config['goal'] && 'Text' === $config['labels']['body'] && 'Go' === $config['labels']['action'] );
check( 'markup in the shortcode is removed', false === strpos( $html, '<b>' ) );
check( 'a bad goal falls back to the default goal', 'qg_def456' === config_of( do_shortcode( '[quietjar goal="nope"]' ) )['goal'] );
check( 'the script loads from quietjar.com', 'https://quietjar.com/js/latest/quietjar.js' === wp_scripts()->registered['quietjar-widget']->src );
$footer = footer_scripts();
check( 'the footer prints the script once', 1 === substr_count( $footer, 'https://quietjar.com/js/latest/quietjar.js' ) );

reset_scripts();
$config = config_of( do_blocks( '<!-- wp:quietjar/button {"headline":"From the block"} /-->' ) );
check( 'the block renders with its own headline', 'From the block' === $config['labels']['headline'] && 'qg_def456' === $config['goal'] );
check( 'the block loads the script', wp_script_is( 'quietjar-widget' ) );

reset_scripts();
do_action( 'wp_enqueue_scripts' );
check( 'without the floating button other pages load no script', ! wp_script_is( 'quietjar-widget' ) );

save( array( 'site' => 'qj_abc123', 'floating' => '1', 'server' => 'http://localhost:3000/some/path', 'headline' => '</script><script>alert(1)' ) );
do_action( 'wp_enqueue_scripts' );
check( 'the floating button loads the script from your own server', 'http://localhost:3000/js/latest/quietjar.js' === wp_scripts()->registered['quietjar-widget']->src );

wp_set_current_user( 1 );
do_action( 'admin_init' );
ob_start();
quietjar_render_page();
$page = ob_get_clean();
check( 'the settings page has a nonce and every field', false !== strpos( $page, '_wpnonce' ) && substr_count( $page, 'id="quietjar-' ) === count( quietjar_fields() ) + 1 );
wp_set_current_user( 0 );
ob_start();
quietjar_render_page();
check( 'visitors without rights see no settings page', '' === ob_get_clean() );

deactivate_plugins( 'quietjar/quietjar.php' );
check( 'deleting the plugin works', true === delete_plugins( array( 'quietjar/quietjar.php' ) ) );
check( 'deleting removes the folder and the settings', ! file_exists( WP_PLUGIN_DIR . '/quietjar' ) && false === get_option( 'quietjar_settings' ) );

echo $failures ? "$failures failed\n" : "all passed\n";
file_put_contents( '/results/exit', $failures ? '1' : '0' );
