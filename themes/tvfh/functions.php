<?php
/**
 * TVFH – Kind-Theme von "Starter".
 */

defined( 'ABSPATH' ) || exit;

define( 'TVFH_VERSION', '0.1.0' );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'tvfh', get_stylesheet_directory_uri() . '/assets/css/tvfh.css', array( 'starter' ), TVFH_VERSION );
} );

add_action( 'after_setup_theme', function () {
	add_editor_style( 'assets/css/tvfh.css' );
} );

require_once __DIR__ . '/inc/setup.php';
