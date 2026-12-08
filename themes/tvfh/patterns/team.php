<?php
/**
 * Title: Team – Personen
 * Slug: tvfh/team
 * Categories: starter-sections
 * Description: Vorstand und Trainer:innen mit Foto, Name und Funktion.
 */
$tvfh_groups = array(
	'Vorstand'        => array( array( 'Vorname Nachname', 'Obfrau / Obmann' ), array( 'Vorname Nachname', 'Stellvertretung' ), array( 'Vorname Nachname', 'Kassier:in' ), array( 'Vorname Nachname', 'Schriftführer:in' ) ),
	'Trainer:innen'   => array( array( 'Vorname Nachname', 'Kinderturnen' ), array( 'Vorname Nachname', 'Jugend und Geräteturnen' ), array( 'Vorname Nachname', 'Erwachsene' ), array( 'Vorname Nachname', 'Senioren' ) ),
);
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><?php foreach ( $tvfh_groups as $tvfh_label => $tvfh_people ) : ?><!-- wp:heading {"className":"is-style-banner"} -->
<h2 class="wp-block-heading is-style-banner"><?php echo esc_html( $tvfh_label ); ?></h2>
<!-- /wp:heading -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30","margin":{"bottom":"var:preset|spacing|50"}}},"layout":{"type":"grid","minimumColumnWidth":"13rem"}} -->
<div class="wp-block-group" style="margin-bottom:var(--wp--preset--spacing--50)"><?php foreach ( $tvfh_people as $tvfh_person ) : ?><!-- wp:group {"className":"is-style-ticket starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket starter-reveal"><!-- wp:image {"aspectRatio":"1","scale":"cover","sizeSlug":"medium","className":"is-style-clipping","style":{"border":{"radius":"999px"}}} -->
<figure class="wp-block-image size-medium has-custom-border is-style-clipping"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/platzhalter.svg' ) ); ?>" alt="Portrait (Platzhalter)" style="border-radius:999px;aspect-ratio:1;object-fit:cover"/></figure>
<!-- /wp:image -->

<!-- wp:heading {"level":3,"fontSize":"large"} -->
<h3 class="wp-block-heading has-large-font-size"><?php echo esc_html( $tvfh_person[0] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"muted","fontSize":"small"} -->
<p class="has-muted-color has-text-color has-small-font-size"><?php echo esc_html( $tvfh_person[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->
