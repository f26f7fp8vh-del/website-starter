<?php
/**
 * Title: Text mit Bild und Fakten
 * Slug: tvfh/text-bild
 * Categories: starter-sections
 * Description: Allgemeiner Abschnitt, z. B. für Leistungszentrum oder Vereinshaus. "[Thema]" ersetzen.
 */
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:columns {"verticalAlignment":"center","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Kurze Einleitung zu [Thema].</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Ausführlicher Text mit allen wichtigen Informationen. Dieser Abschnitt lässt sich im Editor frei bearbeiten, verschieben oder duplizieren.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:image {"sizeSlug":"large","className":"starter-reveal","style":{"border":{"radius":"28px"}}} -->
<figure class="wp-block-image size-large has-custom-border starter-reveal"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/platzhalter.svg' ) ); ?>" alt="Foto (Platzhalter)" style="border-radius:28px"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:columns {"className":"starter-reveal","style":{"spacing":{"margin":{"top":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns starter-reveal" style="margin-top:var(--wp--preset--spacing--50)"><!-- wp:column {"className":"is-style-ticket"} -->
<div class="wp-block-column is-style-ticket"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Fakt 1</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Kurze Erklärung.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"className":"is-style-ticket"} -->
<div class="wp-block-column is-style-ticket"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Fakt 2</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Kurze Erklärung.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"className":"is-style-ticket"} -->
<div class="wp-block-column is-style-ticket"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Fakt 3</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Kurze Erklärung.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
