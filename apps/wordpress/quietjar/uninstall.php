<?php
/**
 * Removes the settings when the plugin is deleted.
 *
 * @package QuietJar
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

if ( is_multisite() ) {
	$quietjar_sites = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);
	foreach ( $quietjar_sites as $quietjar_site ) {
		delete_blog_option( $quietjar_site, 'quietjar_settings' );
	}
} else {
	delete_option( 'quietjar_settings' );
}
