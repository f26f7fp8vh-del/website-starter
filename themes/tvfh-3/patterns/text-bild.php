<?php
/**
 * Title: Text mit Bild und Fakten
 * Slug: tvfh/text-bild
 * Categories: starter-pages
 * Description: "[Thema]" ersetzen.
 */
?>
<!-- wp:columns {"align":"wide","verticalAlignment":"center","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|60"}}}} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Kurze Einleitung zu [Thema].</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Ausführlicher Text mit allen wichtigen Informationen. Dieser Abschnitt lässt sich im Editor frei bearbeiten, verschieben oder duplizieren.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"is-style-rounded"} -->
<figure class="wp-block-image size-large is-style-rounded"><img src="<?php echo esc_url( tvfh_img( 'ringe', 1400 ) ); ?>" alt="Beispielfoto (wird durch ein eigenes Foto ersetzt)"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns -->

<!-- wp:group {"align":"wide","className":"tvfh-values","layout":{"type":"grid","minimumColumnWidth":"14rem"}} -->
<div class="wp-block-group alignwide tvfh-values"><?php foreach ( array( 1, 2, 3 ) as $tvfh_n ) : ?><!-- wp:group {"className":"is-style-soft","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-soft"><!-- wp:heading {"level":3,"fontSize":"large"} -->
<h3 class="wp-block-heading has-large-font-size">Fakt <?php echo (int) $tvfh_n; ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Kurze Erklärung.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group -->
