<?php
/**
 * Title: Verein in Zahlen (dunkel)
 * Slug: tvfh/zahlen
 * Categories: starter-sections
 */
$tvfh_facts = array(
	array( '[Jahr]', 'gegründet in Hötting' ),
	array( '[000]', 'Mitglieder aller Generationen' ),
	array( '[00]', 'Turnstunden pro Woche' ),
	array( '[00]', 'ehrenamtliche Trainer:innen' ),
);
?>
<!-- wp:group {"align":"full","backgroundColor":"night","style":{"spacing":{"padding":{"top":"var:preset|spacing|60","bottom":"var:preset|spacing|60","left":"var:preset|spacing|30","right":"var:preset|spacing|30"}}},"layout":{"type":"constrained","contentSize":"1320px"}} -->
<div class="wp-block-group alignfull has-night-background-color has-background" style="padding-top:var(--wp--preset--spacing--60);padding-right:var(--wp--preset--spacing--30);padding-bottom:var(--wp--preset--spacing--60);padding-left:var(--wp--preset--spacing--30)"><!-- wp:paragraph {"className":"is-style-eyebrow"} -->
<p class="is-style-eyebrow">Der Verein in Zahlen</p>
<!-- /wp:paragraph -->

<!-- wp:columns {"className":"tvfh-cols-ruled starter-reveal","style":{"spacing":{"margin":{"top":"var:preset|spacing|40"}}}} -->
<div class="wp-block-columns tvfh-cols-ruled starter-reveal" style="margin-top:var(--wp--preset--spacing--40)"><?php foreach ( $tvfh_facts as $tvfh_f ) : ?><!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"className":"tvfh-bignum"} -->
<p class="tvfh-bignum"><?php echo esc_html( $tvfh_f[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"fontSize":"small"} -->
<p class="has-small-font-size"><?php echo esc_html( $tvfh_f[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<?php endforeach; ?></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
