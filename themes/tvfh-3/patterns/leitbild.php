<?php
/**
 * Title: Leitbild – Werte
 * Slug: tvfh/leitbild
 * Categories: starter-pages
 */

$tvfh_values = array(
	array( 'Bewegung für alle', 'Turnen ist für jedes Alter und jedes Können da. Bei uns zählt Freude an der Bewegung mehr als Leistung.' ),
	array( 'Gemeinschaft', 'Wir sind ein Verein, in dem man sich kennt, hilft und gemeinsam feiert.' ),
	array( 'Tradition mit Zukunft', 'Wir pflegen unsere Geschichte und entwickeln unser Angebot weiter.' ),
	array( 'Ehrenamt', 'Unsere Trainer:innen engagieren sich mit Herz und Fachwissen, meist ehrenamtlich.' ),
	array( 'Sicherheit und Respekt', 'Kinderschutz, faire Regeln und ein respektvoller Umgang sind für uns selbstverständlich.' ),
	array( 'Verwurzelt in Hötting', 'Wir sind Teil des Stadtteils und gestalten das Vereinsleben in Innsbruck mit.' ),
);
?>
<!-- wp:paragraph {"className":"is-style-statement","fontSize":"x-large"} -->
<p class="is-style-statement has-x-large-font-size">Wir bringen Hötting in Bewegung, mit Freude, Respekt und Gemeinschaft. (Hier steht euer Leitsatz.)</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"tvfh-values","layout":{"type":"grid","minimumColumnWidth":"17rem"}} -->
<div class="wp-block-group alignwide tvfh-values"><?php foreach ( $tvfh_values as $tvfh_i => $tvfh_v ) : ?><!-- wp:group {"className":"is-style-soft starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-soft starter-reveal"><!-- wp:paragraph {"className":"tvfh-story__num"} -->
<p class="tvfh-story__num"><?php echo esc_html( sprintf( '%02d', $tvfh_i + 1 ) ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3,"fontSize":"large"} -->
<h3 class="wp-block-heading has-large-font-size"><?php echo esc_html( $tvfh_v[0] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_v[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->
