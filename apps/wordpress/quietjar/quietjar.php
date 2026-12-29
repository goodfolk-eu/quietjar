<?php
/**
 * Plugin Name:       QuietJar
 * Plugin URI:        https://quietjar.com
 * Description:       A support button with a goal. Visitors pay on your page, and the button hides once the goal is met.
 * Version:           1.0.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Goodfolk
 * Author URI:        https://goodfolk.eu
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       quietjar
 *
 * @package QuietJar
 */

defined( 'ABSPATH' ) || exit;

const QUIETJAR_VERSION = '1.0.0';
const QUIETJAR_OPTION  = 'quietjar_settings';
const QUIETJAR_SERVER  = 'https://quietjar.com';

require_once __DIR__ . '/settings.php';

/**
 * The widget's own config object, built from the saved settings.
 *
 * @param array $overrides Values for a single button, keyed like the settings.
 */
function quietjar_config( array $overrides = array() ): array {
	$values = array_merge( quietjar_settings(), array_filter( $overrides, 'strlen' ) );
	$config = array();
	foreach ( quietjar_fields() as $key => $field ) {
		if ( ! isset( $field['path'] ) || '' === $values[ $key ] || array() === $values[ $key ] ) {
			continue;
		}
		$value = $values[ $key ];
		if ( 'icon' === $key && 'none' === $value ) {
			$value = '';
		}
		$path = $field['path'];
		if ( isset( $path[1] ) ) {
			$config[ $path[0] ][ $path[1] ] = $value;
		} else {
			$config[ $path[0] ] = $value;
		}
	}
	return $config;
}

/**
 * Loads the widget in the footer of the current page.
 *
 * The widget reads one config object per page. A button placed in the content
 * wins from the floating one, so visitors never see two.
 */
function quietjar_enqueue(): void {
	if ( wp_script_is( 'quietjar-widget' ) ) {
		return;
	}
	$settings = quietjar_settings();
	$server   = '' === $settings['server'] ? QUIETJAR_SERVER : $settings['server'];
	$floating = $settings['floating'] ? wp_json_encode( quietjar_config(), JSON_HEX_TAG | JSON_HEX_AMP ) : 'null';

	wp_enqueue_script(
		'quietjar-widget',
		$server . '/js/latest/quietjar.js',
		array(),
		QUIETJAR_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	// Another plugin can render the content without printing it. Without a button on the
	// page, the widget goes into a detached element instead of falling back to the corner.
	wp_add_inline_script(
		'quietjar-widget',
		'(function () {
	var slot = document.querySelector("[data-quietjar]");
	window.QuietJar = slot ? JSON.parse(slot.dataset.quietjar) : ' . $floating . ' || {};
	if (slot || !' . $floating . ') window.QuietJar.mount = { target: slot || document.createElement("div") };
})();',
		'before'
	);
}

/**
 * Markup for a button in the content. Empty until the site key is filled in.
 *
 * @param array $overrides Values for this button, keyed like the settings.
 */
function quietjar_button( array $overrides ): string {
	if ( '' === quietjar_settings()['site'] || is_feed() ) {
		return '';
	}
	quietjar_enqueue();
	return sprintf(
		'<div class="quietjar-button" data-quietjar="%s"></div>',
		esc_attr( wp_json_encode( quietjar_config( $overrides ) ) )
	);
}

/**
 * Cleans the values an author can set on one button.
 *
 * @param array $attributes Block or shortcode attributes.
 */
function quietjar_overrides( array $attributes ): array {
	$overrides = array();
	$fields    = quietjar_fields();
	foreach ( array( 'goal', 'headline', 'body', 'action' ) as $key ) {
		$overrides[ $key ] = quietjar_sanitize_field( $fields[ $key ], $attributes[ $key ] ?? '' ) ?? '';
	}
	return $overrides;
}

/**
 * Renders the block.
 *
 * @param array $attributes Block attributes.
 */
function quietjar_render_block( array $attributes ): string {
	$button = quietjar_button( quietjar_overrides( $attributes ) );
	return '' === $button ? '' : sprintf( '<div %s>%s</div>', get_block_wrapper_attributes(), $button );
}

/**
 * Renders [quietjar goal="" headline="" text="" button=""].
 *
 * @param array|string $attributes Shortcode attributes.
 */
function quietjar_render_shortcode( $attributes ): string {
	$attributes = shortcode_atts(
		array(
			'goal'     => '',
			'headline' => '',
			'text'     => '',
			'button'   => '',
		),
		$attributes,
		'quietjar'
	);
	return quietjar_button(
		quietjar_overrides(
			array(
				'goal'     => $attributes['goal'],
				'headline' => $attributes['headline'],
				'body'     => $attributes['text'],
				'action'   => $attributes['button'],
			)
		)
	);
}

add_action(
	'init',
	function () {
		register_block_type( __DIR__ . '/block', array( 'render_callback' => 'quietjar_render_block' ) );
		add_shortcode( 'quietjar', 'quietjar_render_shortcode' );
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		$settings = quietjar_settings();
		if ( $settings['floating'] && '' !== $settings['site'] ) {
			quietjar_enqueue();
		}
	}
);

add_action(
	'enqueue_block_editor_assets',
	function () {
		$settings = quietjar_settings();
		$data     = array(
			'ready'    => '' !== $settings['site'],
			'headline' => $settings['headline'],
			'body'     => $settings['body'],
			'action'   => $settings['action'],
			'goal'     => $settings['goal'],
		);
		wp_add_inline_script(
			'quietjar-button-editor-script',
			'window.quietjarBlock = ' . wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP ) . ';',
			'before'
		);
	}
);
