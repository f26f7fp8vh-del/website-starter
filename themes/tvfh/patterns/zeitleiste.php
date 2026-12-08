<?php
/**
 * Title: Vereinsgeschichte – 3D-Zeitleiste
 * Slug: tvfh/zeitleiste
 * Categories: starter-sections
 * Description: Meilensteine, die beim Scrollen räumlich einschwenken. Einträge einfach duplizieren.
 */
$tvfh_steps = array(
	array( '[Jahr]', 'Die Gründung', 'Wer hat den Verein gegründet, und warum? Hier ist Platz für die Gründungsgeschichte.', true ),
	array( '[Jahr]', 'Das erste Turnerheim', 'Wann und wie der Verein sein eigenes Zuhause bekommen hat.', false ),
	array( '[Jahr]', 'Schwere Zeiten, neuer Anfang', 'Ein Kapitel über Krieg, Neubeginn oder einen besonderen Wendepunkt.', true ),
	array( '[Jahr]', 'Erfolge und Turnfeste', 'Besondere Meisterschaften, Feste und Persönlichkeiten.', false ),
	array( 'Heute', 'Turnen ist mehr', 'Ein lebendiger Verein mit Angeboten für alle Generationen in Hötting.', false ),
);
?>
<!-- wp:group {"align":"wide","style":{"spacing":{"padding":{"top":"var:preset|spacing|40","bottom":"var:preset|spacing|40"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group alignwide" style="padding-top:var(--wp--preset--spacing--40);padding-bottom:var(--wp--preset--spacing--40)"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Hier entsteht die Chronik des Vereins. Jeder Abschnitt steht für einen Meilenstein und kann mit Text und historischen Fotos befüllt werden.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"className":"starter-timeline","style":{"spacing":{"margin":{"top":"var:preset|spacing|50"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group starter-timeline" style="margin-top:var(--wp--preset--spacing--50)"><?php foreach ( $tvfh_steps as $tvfh_step ) : ?><!-- wp:group {"className":"starter-timeline__item is-style-card starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group starter-timeline__item is-style-card starter-reveal"><!-- wp:paragraph {"className":"starter-timeline__year"} -->
<p class="starter-timeline__year"><?php echo esc_html( $tvfh_step[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $tvfh_step[1] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_step[2] ); ?></p>
<!-- /wp:paragraph -->
<?php if ( $tvfh_step[3] ) : ?>
<!-- wp:image {"sizeSlug":"large","className":"is-style-archive"} -->
<figure class="wp-block-image size-large is-style-archive"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/archiv.svg' ) ); ?>" alt="Historisches Foto (Platzhalter)"/></figure>
<!-- /wp:image -->
<?php endif; ?></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
