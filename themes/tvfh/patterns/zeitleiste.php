<?php
/**
 * Title: Vereinsgeschichte – Chronik mit Zeitungsausschnitten
 * Slug: tvfh/zeitleiste
 * Categories: starter-pages
 * Description: Zeitungskopf, Einleitung und eine Zeitleiste aus Zeitungsausschnitten, die beim Scrollen räumlich einschwenken.
 */
$tvfh_steps = array(
	array( '[Jahr]', 'Die Gründung', "Wia's ang'fangt hat: Wer hat den Verein gegründet, und warum? Hier ist Platz für die Gründungsgeschichte.", true, 'Abb. 1 · Die Gründungsmitglieder' ),
	array( '[Jahr]', 'Das erste Turnerheim', 'Wann und wie der Verein sein eigenes Zuhause in Hötting bekommen hat.', false, '' ),
	array( '[Jahr]', 'Schwere Zeiten, neuer Anfang', 'Ein Kapitel über Krieg, Neubeginn oder einen besonderen Wendepunkt.', true, 'Abb. 2 · Der Neubeginn' ),
	array( '[Jahr]', 'Erfolge und Turnfeste', 'Besondere Meisterschaften, Feste und Persönlichkeiten, über die man in Hötting heute noch redet.', false, '' ),
	array( 'Heute', 'Turnen ist mehr', 'Ein lebendiger Verein für alle Generationen, verwurzelt in Hötting und offen für alle.', false, '' ),
);
?>
<!-- wp:group {"align":"wide","className":"tvfh-masthead","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide tvfh-masthead"><!-- wp:separator {"className":"tvfh-masthead__rule is-style-wide"} -->
<hr class="wp-block-separator has-alpha-channel-opacity tvfh-masthead__rule is-style-wide"/>
<!-- /wp:separator -->

<!-- wp:heading {"textAlign":"center","className":"tvfh-masthead__title"} -->
<h2 class="wp-block-heading has-text-align-center tvfh-masthead__title">Höttinger Turn-Chronik</h2>
<!-- /wp:heading -->

<!-- wp:columns {"isStackedOnMobile":false,"className":"tvfh-masthead__info"} -->
<div class="wp-block-columns is-not-stacked-on-mobile tvfh-masthead__info"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Seit [Jahr]</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Sonderausgabe Vereinsgeschichte</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Preis: ein Purzelbaum</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->

<!-- wp:columns {"align":"wide","verticalAlignment":"center","style":{"spacing":{"margin":{"top":"var:preset|spacing|50"},"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center" style="margin-top:var(--wp--preset--spacing--50)"><!-- wp:column {"verticalAlignment":"center","width":"66%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:66%"><!-- wp:paragraph {"className":"is-style-statement"} -->
<p class="is-style-statement">Generationen von Hötting in Bewegung. Eine Chronik in Ausschnitten, mit Fotos aus dem Vereinsarchiv und Geschichten, die man sich in Hötting heute noch erzählt.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"34%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:34%"><!-- wp:image {"sizeSlug":"full","className":"tvfh-ink"} -->
<figure class="wp-block-image size-full tvfh-ink"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/ringe-turner.svg' ) ); ?>" alt="Zeichnung: Turner an den Ringen"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:group {"align":"wide","className":"starter-timeline","style":{"spacing":{"margin":{"top":"var:preset|spacing|60"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group alignwide starter-timeline" style="margin-top:var(--wp--preset--spacing--60)"><?php foreach ( $tvfh_steps as $tvfh_step ) : ?><!-- wp:group {"className":"starter-timeline__item is-style-clipping starter-reveal","layout":{"type":"default"}} -->
<div class="wp-block-group starter-timeline__item is-style-clipping starter-reveal"><!-- wp:paragraph {"className":"starter-timeline__year"} -->
<p class="starter-timeline__year"><?php echo esc_html( $tvfh_step[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $tvfh_step[1] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $tvfh_step[2] ); ?></p>
<!-- /wp:paragraph -->
<?php if ( $tvfh_step[3] ) : ?>
<!-- wp:image {"sizeSlug":"large","className":"is-style-clipping"} -->
<figure class="wp-block-image size-large is-style-clipping"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/archiv.svg' ) ); ?>" alt="Historisches Foto (Platzhalter)"/><figcaption class="wp-element-caption"><?php echo esc_html( $tvfh_step[4] ); ?></figcaption></figure>
<!-- /wp:image -->
<?php endif; ?></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->

<!-- wp:image {"align":"wide","sizeSlug":"full","className":"tvfh-ink","style":{"spacing":{"margin":{"top":"var:preset|spacing|50"}}}} -->
<figure class="wp-block-image alignwide size-full tvfh-ink" style="margin-top:var(--wp--preset--spacing--50)"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/nordkette.svg' ) ); ?>" alt="Zeichnung: Nordkette über Hötting"/></figure>
<!-- /wp:image -->
