<?php
/**
 * Plugin Name: Starter Mitgliedsanmeldung
 * Description: Anmeldeformular für neue Vereinsmitglieder. Jede Anmeldung wird als Excel-Datei (.xlsx) per E-Mail verschickt. Shortcode: [mitgliedsanmeldung]
 * Version: 0.2.0
 * Requires at least: 6.6
 * Requires PHP: 8.0
 * License: GPL-2.0-or-later
 * Text Domain: starter-mitgliedsanmeldung
 */

defined( 'ABSPATH' ) || exit;

define( 'SMA_VERSION', '0.2.0' );
define( 'SMA_URL', plugin_dir_url( __FILE__ ) );

require_once __DIR__ . '/includes/class-xlsx.php';
require_once __DIR__ . '/includes/settings.php';
require_once __DIR__ . '/includes/form.php';
