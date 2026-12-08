<?php
/**
 * Title: Damals & heute – Bildvergleich
 * Slug: tvfh/damals-heute
 * Categories: starter-pages
 * Description: Zwei Bilder übereinander, mit einem Regler vergleichbar. Erstes Bild = damals, zweites Bild = heute.
 */
?>
<!-- wp:group {"align":"full","className":"tvfh-section tvfh-dh","layout":{"type":"constrained","contentSize":"1360px"}} -->
<div class="wp-block-group alignfull tvfh-section tvfh-dh"><!-- wp:columns {"verticalAlignment":"center","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|60"}}}} -->
<div class="wp-block-columns are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"38%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:38%"><!-- wp:paragraph {"className":"is-style-eyebrow"} -->
<p class="is-style-eyebrow">Unsere Geschichte</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"fontSize":"xx-large"} -->
<h2 class="wp-block-heading has-xx-large-font-size">Damals &amp; <em>heute</em></h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Seit Generationen turnt Hötting bei uns. Die Geräte sind moderner geworden, die Freude an der Bewegung ist dieselbe geblieben. Zieh den Regler und schau, was sich verändert hat.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"className":"is-style-arrow"} -->
<div class="wp-block-button is-style-arrow"><a class="wp-block-button__link wp-element-button" href="/unser-verein/vereinsgeschichte/">Zur Vereinsgeschichte</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"62%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:62%"><!-- wp:group {"className":"tvfh-compare","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-compare"><!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( tvfh_img( 'damals', 1600 ) ); ?>" alt="Turnstunde früher (Beispielfoto)"/></figure>
<!-- /wp:image -->

<!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( tvfh_img( 'heute', 1600 ) ); ?>" alt="Turnstunde heute (Beispielfoto)"/></figure>
<!-- /wp:image --></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
