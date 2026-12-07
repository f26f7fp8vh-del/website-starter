<?php
/**
 * Title: Jahresprogramm
 * Slug: tvfh/jahresprogramm
 * Categories: starter-pages
 */
$tvfh_months = array(
	array( 'Jänner', '[Datum]', 'Neujahrsturnen', 'Vereinshaus' ),
	array( 'März', '[Datum]', 'Jahreshauptversammlung', 'Vereinshaus' ),
	array( 'Mai', '[Datum]', 'Vereinsmeisterschaft', 'Turnhalle [Ort]' ),
	array( 'Juli', '[Datum]', 'Sommerfest und Saisonabschluss', 'Vereinshaus' ),
	array( 'September', '[Datum]', 'Start der Turnstunden', 'alle Hallen' ),
	array( 'Oktober', '[Datum]', 'Vereinsausflug', '[Ziel]' ),
	array( 'Dezember', '[Datum]', 'Weihnachtsturnen', 'Turnhalle [Ort]' ),
);
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Alle wichtigen Termine des Vereinsjahres auf einen Blick. Änderungen kündigen wir rechtzeitig an.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"style":{"spacing":{"blockGap":"0","margin":{"top":"var:preset|spacing|40"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group" style="margin-top:var(--wp--preset--spacing--40)"><?php foreach ( $tvfh_months as $tvfh_m ) : ?><!-- wp:columns {"verticalAlignment":"center","isStackedOnMobile":false,"className":"starter-reveal","style":{"border":{"bottom":{"color":"var:preset|color|line","width":"1px"}},"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}}} -->
<div class="wp-block-columns are-vertically-aligned-center is-not-stacked-on-mobile starter-reveal" style="border-bottom-color:var(--wp--preset--color--line);border-bottom-width:1px;padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:column {"verticalAlignment":"center","width":"30%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:30%"><!-- wp:paragraph {"textColor":"primary","fontSize":"x-large","fontFamily":"heading"} -->
<p class="has-primary-color has-text-color has-heading-font-family has-x-large-font-size"><?php echo esc_html( $tvfh_m[0] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:heading {"level":3,"style":{"spacing":{"margin":{"bottom":"0"}}},"fontSize":"large"} -->
<h3 class="wp-block-heading has-large-font-size" style="margin-bottom:0"><?php echo esc_html( $tvfh_m[2] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"muted","fontSize":"small"} -->
<p class="has-muted-color has-text-color has-small-font-size"><?php echo esc_html( $tvfh_m[1] . ' · ' . $tvfh_m[3] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
