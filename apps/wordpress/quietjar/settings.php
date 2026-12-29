<?php
/**
 * The settings, how they map to the widget's config, and the settings page.
 *
 * @package QuietJar
 */

defined( 'ABSPATH' ) || exit;

/**
 * Every setting. `path` is its place in the widget's config object.
 */
function quietjar_fields(): array {
	return array(
		'site'          => array(
			'section' => 'button',
			'path'    => array( 'site' ),
			'type'    => 'text',
			'pattern' => '/^qj_\w+$/',
			'label'   => __( 'Site key', 'quietjar' ),
			'help'    => __( 'Starts with qj_. It is public, so it is safe to store here.', 'quietjar' ),
		),
		'goal'          => array(
			'section' => 'button',
			'path'    => array( 'goal' ),
			'type'    => 'text',
			'pattern' => '/^qg_\w+$/',
			'label'   => __( 'Goal', 'quietjar' ),
			'help'    => __( 'Starts with qg_. Leave it empty for a button without a goal.', 'quietjar' ),
		),
		'goal_reached'  => array(
			'section' => 'button',
			'path'    => array( 'goalReached' ),
			'type'    => 'select',
			'default' => 'hide',
			'label'   => __( 'When the goal is met', 'quietjar' ),
			'options' => array(
				'hide'          => __( 'Hide the button', 'quietjar' ),
				'show'          => __( 'Keep the button, hide the progress bar', 'quietjar' ),
				'show-with-bar' => __( 'Keep the button and the progress bar', 'quietjar' ),
			),
		),
		'floating'      => array(
			'section' => 'button',
			'type'    => 'checkbox',
			'default' => false,
			'keep'    => true,
			'label'   => __( 'Floating button', 'quietjar' ),
			'help'    => __( 'Show the button in a corner of every page. Pages with their own QuietJar block or shortcode show only that one.', 'quietjar' ),
		),
		'corner'        => array(
			'section' => 'button',
			'path'    => array( 'position', 'corner' ),
			'type'    => 'select',
			'default' => 'bottom-right',
			'label'   => __( 'Corner', 'quietjar' ),
			'options' => array(
				'bottom-right'  => __( 'Bottom right', 'quietjar' ),
				'bottom-center' => __( 'Bottom center', 'quietjar' ),
				'bottom-left'   => __( 'Bottom left', 'quietjar' ),
				'top-right'     => __( 'Top right', 'quietjar' ),
				'top-center'    => __( 'Top center', 'quietjar' ),
				'top-left'      => __( 'Top left', 'quietjar' ),
			),
		),
		'headline'      => array(
			'section' => 'look',
			'path'    => array( 'labels', 'headline' ),
			'type'    => 'text',
			'label'   => __( 'Headline', 'quietjar' ),
		),
		'body'          => array(
			'section' => 'look',
			'path'    => array( 'labels', 'body' ),
			'type'    => 'textarea',
			'label'   => __( 'Text', 'quietjar' ),
		),
		'action'        => array(
			'section' => 'look',
			'path'    => array( 'labels', 'action' ),
			'type'    => 'text',
			'label'   => __( 'Button label', 'quietjar' ),
			'help'    => __( 'Used when the button has a goal or a text. The default is Support.', 'quietjar' ),
		),
		'icon'          => array(
			'section' => 'look',
			'path'    => array( 'labels', 'icon' ),
			'type'    => 'text',
			'label'   => __( 'Icon', 'quietjar' ),
			'help'    => __( 'One symbol or emoji. Leave it empty for the QuietJar piglet, or type none for no icon.', 'quietjar' ),
		),
		'color'         => array(
			'section' => 'look',
			'path'    => array( 'style', 'color' ),
			'type'    => 'text',
			'pattern' => '/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i',
			'label'   => __( 'Color', 'quietjar' ),
			'help'    => __( 'A hex color such as #0369a1.', 'quietjar' ),
		),
		'font'          => array(
			'section' => 'look',
			'path'    => array( 'style', 'font' ),
			'type'    => 'select',
			'default' => 'rounded',
			'label'   => __( 'Font', 'quietjar' ),
			'options' => array(
				'rounded' => __( 'Rounded', 'quietjar' ),
				'system'  => __( 'System', 'quietjar' ),
				'serif'   => __( 'Serif', 'quietjar' ),
				'mono'    => __( 'Monospace', 'quietjar' ),
				'inherit' => __( 'Same as your theme', 'quietjar' ),
			),
		),
		'currency'      => array(
			'section' => 'donations',
			'path'    => array( 'currency' ),
			'type'    => 'text',
			'pattern' => '/^[a-z]{3}$/i',
			'label'   => __( 'Currency', 'quietjar' ),
			'help'    => __( 'Three letters, such as eur or usd. Use the same currency as in your QuietJar dashboard.', 'quietjar' ),
		),
		'amounts'       => array(
			'section' => 'donations',
			'path'    => array( 'amounts' ),
			'type'    => 'numbers',
			'default' => array(),
			'keep'    => true,
			'label'   => __( 'Amounts', 'quietjar' ),
			'help'    => __( 'Up to 4 amounts, separated by commas, such as 3, 5, 10.', 'quietjar' ),
		),
		'min_amount'    => array(
			'section' => 'donations',
			'path'    => array( 'minAmount' ),
			'type'    => 'number',
			'label'   => __( 'Smallest donation', 'quietjar' ),
		),
		'monthly'       => array(
			'section' => 'donations',
			'path'    => array( 'monthly' ),
			'type'    => 'checkbox',
			'default' => true,
			'label'   => __( 'Monthly donations', 'quietjar' ),
			'help'    => __( 'Let supporters repeat their donation every month.', 'quietjar' ),
		),
		'close_enabled' => array(
			'section' => 'closing',
			'path'    => array( 'close', 'enabled' ),
			'type'    => 'checkbox',
			'default' => true,
			'label'   => __( 'Close button', 'quietjar' ),
			'help'    => __( 'Let visitors close the button.', 'quietjar' ),
		),
		'close_after'   => array(
			'section' => 'closing',
			'path'    => array( 'close', 'after' ),
			'type'    => 'select',
			'default' => 'session',
			'label'   => __( 'After closing, hide it', 'quietjar' ),
			'options' => array(
				'session' => __( 'For the rest of the visit', 'quietjar' ),
				'days'    => __( 'For a number of days', 'quietjar' ),
				'never'   => __( 'Until the next page', 'quietjar' ),
				'forever' => __( 'Forever', 'quietjar' ),
			),
		),
		'close_days'    => array(
			'section' => 'closing',
			'path'    => array( 'close', 'days' ),
			'type'    => 'number',
			'label'   => __( 'Days hidden after closing', 'quietjar' ),
			'help'    => __( 'The default is 7.', 'quietjar' ),
		),
		'donation_days' => array(
			'section' => 'closing',
			'path'    => array( 'donation', 'hideDays' ),
			'type'    => 'number',
			'label'   => __( 'Days hidden after a donation', 'quietjar' ),
			'help'    => __( 'The default is 30.', 'quietjar' ),
		),
		'server'        => array(
			'section' => 'advanced',
			'path'    => array( 'api' ),
			'type'    => 'url',
			'label'   => __( 'Server address', 'quietjar' ),
			'help'    => __( 'Only for people who run QuietJar on their own server, such as https://donate.example.com. Leave it empty to use quietjar.com.', 'quietjar' ),
		),
	);
}

/**
 * The saved settings, completed with defaults.
 */
function quietjar_settings(): array {
	$defaults = array();
	foreach ( quietjar_fields() as $key => $field ) {
		$defaults[ $key ] = $field['default'] ?? '';
	}
	$saved = get_option( QUIETJAR_OPTION, array() );
	return array_merge( $defaults, is_array( $saved ) ? $saved : array() );
}

/**
 * Cleans one value. Returns null when it is not usable.
 *
 * @param array $field Entry from quietjar_fields().
 * @param mixed $value Raw value.
 * @return mixed
 */
function quietjar_sanitize_field( array $field, $value ) {
	if ( 'checkbox' === $field['type'] ) {
		return (bool) $value;
	}
	if ( 'numbers' === $field['type'] ) {
		$numbers = is_array( $value ) ? $value : explode( ',', is_scalar( $value ) ? (string) $value : '' );
		$numbers = array_map( 'floatval', array_filter( $numbers, 'is_scalar' ) );
		$numbers = array_filter(
			$numbers,
			function ( $number ) {
				return $number > 0;
			}
		);
		return array_slice( array_values( $numbers ), 0, 4 );
	}
	if ( ! is_scalar( $value ) ) {
		return null;
	}
	$value = trim( (string) $value );
	if ( '' === $value ) {
		return '';
	}
	switch ( $field['type'] ) {
		case 'select':
			return isset( $field['options'][ $value ] ) ? $value : null;
		case 'number':
			return is_numeric( $value ) && $value > 0 ? (float) $value : null;
		case 'url':
			$parts = wp_parse_url( esc_url_raw( $value, array( 'https', 'http' ) ) );
			if ( empty( $parts['scheme'] ) || empty( $parts['host'] ) ) {
				return null;
			}
			return $parts['scheme'] . '://' . $parts['host'] . ( isset( $parts['port'] ) ? ':' . $parts['port'] : '' );
		case 'textarea':
			return sanitize_textarea_field( $value );
		default:
			if ( isset( $field['pattern'] ) && ! preg_match( $field['pattern'], $value ) ) {
				return null;
			}
			return sanitize_text_field( $value );
	}
}

/**
 * Reads the settings out of the code from the QuietJar dashboard. Only the
 * known values are used, the code itself is never stored or printed.
 *
 * @param string $code The pasted code.
 * @return array|null Raw values keyed like the settings.
 */
function quietjar_parse_code( string $code ): ?array {
	if ( ! preg_match( '/window\.QuietJar\s*=\s*(\{.*?\})\s*;?\s*<\/script>/s', $code, $match ) ) {
		return null;
	}
	$config = json_decode( $match[1], true );
	if ( ! is_array( $config ) || empty( $config['site'] ) ) {
		return null;
	}
	$values = array();
	foreach ( quietjar_fields() as $key => $field ) {
		$value = $config;
		foreach ( $field['path'] ?? array( '' ) as $step ) {
			$value = is_array( $value ) ? ( $value[ $step ] ?? null ) : null;
		}
		if ( null !== $value ) {
			$values[ $key ] = 'icon' === $key && '' === $value ? 'none' : $value;
		} elseif ( empty( $field['keep'] ) ) {
			$values[ $key ] = $field['default'] ?? '';
		}
	}
	return $values;
}

/**
 * Cleans the submitted settings. An unusable value keeps the saved one.
 *
 * @param mixed $input Submitted form values.
 */
function quietjar_sanitize_settings( $input ): array {
	$input = is_array( $input ) ? $input : array();
	$saved = quietjar_settings();

	if ( isset( $input['code'] ) && is_string( $input['code'] ) && '' !== trim( $input['code'] ) ) {
		$values = quietjar_parse_code( $input['code'] );
		if ( null === $values ) {
			add_settings_error( QUIETJAR_OPTION, 'code', __( 'That does not look like the code from your QuietJar dashboard. Copy the whole code, including both script tags.', 'quietjar' ) );
			return $saved;
		}
		$input = array_merge( $input, $values );
	}

	$clean = array();
	foreach ( quietjar_fields() as $key => $field ) {
		$value = quietjar_sanitize_field( $field, $input[ $key ] ?? '' );
		if ( null === $value ) {
			/* translators: %s: name of the setting. */
			add_settings_error( QUIETJAR_OPTION, $key, sprintf( __( '%s was not saved, because the value is not valid.', 'quietjar' ), $field['label'] ) );
			$value = $saved[ $key ];
		}
		$clean[ $key ] = $value;
	}
	return $clean;
}

/**
 * Prints the form control for one setting.
 *
 * @param array $args Holds the key of the setting.
 */
function quietjar_render_field( array $args ): void {
	$key   = $args['key'];
	$field = quietjar_fields()[ $key ];
	$value = quietjar_settings()[ $key ];
	$id    = 'quietjar-' . $key;
	$name  = QUIETJAR_OPTION . '[' . $key . ']';
	$help  = $field['help'] ?? '';

	switch ( $field['type'] ) {
		case 'checkbox':
			printf(
				'<label for="%1$s"><input type="checkbox" id="%1$s" name="%2$s" value="1" %3$s> %4$s</label>',
				esc_attr( $id ),
				esc_attr( $name ),
				checked( $value, true, false ),
				esc_html( $help )
			);
			return;
		case 'select':
			printf( '<select id="%s" name="%s">', esc_attr( $id ), esc_attr( $name ) );
			foreach ( $field['options'] as $option => $label ) {
				printf( '<option value="%s" %s>%s</option>', esc_attr( $option ), selected( $value, $option, false ), esc_html( $label ) );
			}
			echo '</select>';
			break;
		case 'textarea':
			printf( '<textarea id="%s" name="%s" rows="3" class="regular-text">%s</textarea>', esc_attr( $id ), esc_attr( $name ), esc_textarea( $value ) );
			break;
		case 'number':
			printf( '<input type="number" id="%s" name="%s" value="%s" min="0" step="any" class="small-text">', esc_attr( $id ), esc_attr( $name ), esc_attr( $value ) );
			break;
		default:
			printf(
				'<input type="%s" id="%s" name="%s" value="%s" class="regular-text">',
				'url' === $field['type'] ? 'url' : 'text',
				esc_attr( $id ),
				esc_attr( $name ),
				esc_attr( is_array( $value ) ? implode( ', ', $value ) : $value )
			);
	}
	if ( '' !== $help ) {
		printf( '<p class="description">%s</p>', esc_html( $help ) );
	}
}

/**
 * Prints the settings page.
 */
function quietjar_render_page(): void {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'QuietJar', 'quietjar' ); ?></h1>
		<form action="options.php" method="post">
			<?php settings_fields( 'quietjar' ); ?>
			<h2><label for="quietjar-code"><?php esc_html_e( 'Paste your code', 'quietjar' ); ?></label></h2>
			<p>
				<?php esc_html_e( 'Copy the code from the widget page in your QuietJar dashboard, paste it here and save. It fills in the settings below, and you can change them afterwards.', 'quietjar' ); ?>
				<a href="https://quietjar.com/en/dashboard/widget/"><?php esc_html_e( 'Open the dashboard', 'quietjar' ); ?></a>
			</p>
			<textarea id="quietjar-code" name="<?php echo esc_attr( QUIETJAR_OPTION ); ?>[code]" rows="4" class="large-text code"></textarea>
			<p class="description">
				<?php
				printf(
					/* translators: %s: address of this website. */
					esc_html__( 'Payments only work from the site address in your dashboard. For this site, that is %s.', 'quietjar' ),
					'<code>' . esc_html( home_url() ) . '</code>'
				);
				?>
			</p>
			<?php
			do_settings_sections( 'quietjar' );
			submit_button();
			?>
		</form>
		<h2><?php esc_html_e( 'Show the button inside a page', 'quietjar' ); ?></h2>
		<p>
			<?php
			printf(
				/* translators: %s: the shortcode. */
				esc_html__( 'Add the QuietJar block in the editor, or use the shortcode %s.', 'quietjar' ),
				'<code>[quietjar]</code>'
			);
			?>
		</p>
	</div>
	<?php
}

add_action(
	'admin_init',
	function () {
		register_setting(
			'quietjar',
			QUIETJAR_OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => 'quietjar_sanitize_settings',
			)
		);
		$sections = array(
			'button'    => __( 'Button', 'quietjar' ),
			'look'      => __( 'Text and style', 'quietjar' ),
			'donations' => __( 'Donations', 'quietjar' ),
			'closing'   => __( 'Closing', 'quietjar' ),
			'advanced'  => __( 'Your own server', 'quietjar' ),
		);
		foreach ( $sections as $section => $title ) {
			add_settings_section( 'quietjar-' . $section, $title, '__return_null', 'quietjar' );
		}
		foreach ( quietjar_fields() as $key => $field ) {
			$args = array( 'key' => $key );
			if ( 'checkbox' !== $field['type'] ) {
				$args['label_for'] = 'quietjar-' . $key;
			}
			add_settings_field( $key, $field['label'], 'quietjar_render_field', 'quietjar', 'quietjar-' . $field['section'], $args );
		}
	}
);

add_action(
	'admin_menu',
	function () {
		add_options_page( __( 'QuietJar', 'quietjar' ), __( 'QuietJar', 'quietjar' ), 'manage_options', 'quietjar', 'quietjar_render_page' );
	}
);

add_filter(
	'plugin_action_links_' . plugin_basename( __DIR__ . '/quietjar.php' ),
	function ( $links ) {
		array_unshift(
			$links,
			sprintf( '<a href="%s">%s</a>', esc_url( admin_url( 'options-general.php?page=quietjar' ) ), esc_html__( 'Settings', 'quietjar' ) )
		);
		return $links;
	}
);
