<?php
/**
 * Title: Ausflüge
 * Slug: tvfh/ausfluege
 * Categories: starter-pages
 */
$tvfh_trips = array(
	array( 'Vereinswanderung', 'Jedes Jahr im Herbst geht es gemeinsam in die Berge rund um Innsbruck.' ),
	array( 'Turnfeste', 'Wir besuchen Landes- und Bundesturnfeste und messen uns mit anderen Vereinen.' ),
	array( 'Trainingslager', 'Für Jugend und Leistungszentrum: intensive Trainingstage mit viel Spaß.' ),
);
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Gemeinsam unterwegs sein gehört zum Vereinsleben. Hier findest du unsere regelmäßigen Ausflüge und Reisen.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30","margin":{"top":"var:preset|spacing|40"}}},"layout":{"type":"grid","minimumColumnWidth":"18rem"}} -->
<div class="wp-block-group" style="margin-top:var(--wp--preset--spacing--40)"><?php foreach ( $tvfh_trips as $tvfh_trip ) : ?><!-- wp:group {"className":"is-style-ticket starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket starter-reveal"><!-- wp:image {"aspectRatio":"3/2","scale":"cover","sizeSlug":"large","style":{"border":{"radius":"8px"}}} -->
<figure class="wp-block-image size-large has-custom-border"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/platzhalter.svg' ) ); ?>" alt="Foto (Platzhalter)" style="border-radius:8px;aspect-ratio:3/2;object-fit:cover"/></figure>
<!-- /wp:image -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $tvfh_trip[0] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_trip[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
