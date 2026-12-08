<?php
/**
 * Title: Startseite – Titelseite
 * Slug: tvfh/hero-start
 * Categories: starter-sections
 * Description: Zeitungs-Titelseite mit Plakat-Schrift, invertiertem Balken und 3D-Turnringen.
 */
?>
<!-- wp:group {"align":"full","style":{"spacing":{"padding":{"top":"var:preset|spacing|30","bottom":"var:preset|spacing|50","left":"var:preset|spacing|30","right":"var:preset|spacing|30"}}},"layout":{"type":"constrained","contentSize":"1320px"}} -->
<div class="wp-block-group alignfull" style="padding-top:var(--wp--preset--spacing--30);padding-right:var(--wp--preset--spacing--30);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--30)"><!-- wp:group {"className":"tvfh-dateline","layout":{"type":"flex","justifyContent":"space-between"}} -->
<div class="wp-block-group tvfh-dateline"><!-- wp:paragraph -->
<p>Nr. 1 · Ausgabe Hötting</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Friesen Hötting TurnVerein · gegründet [Jahr]</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Preis: unbezahlbar</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:heading {"level":1,"className":"is-style-poster","style":{"spacing":{"margin":{"top":"var:preset|spacing|30"}}}} -->
<h1 class="wp-block-heading is-style-poster" style="margin-top:var(--wp--preset--spacing--30)">Turnen</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"is-style-banner","style":{"typography":{"fontSize":"clamp(4.6rem, 15vw, 15rem)"}},"fontFamily":"heading"} -->
<p class="is-style-banner has-heading-font-family" style="font-size:clamp(4.6rem, 15vw, 15rem)">ist mehr.</p>
<!-- /wp:paragraph -->

<!-- wp:columns {"style":{"spacing":{"margin":{"top":"var:preset|spacing|40"},"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns" style="margin-top:var(--wp--preset--spacing--40)"><!-- wp:column {"width":"54%"} -->
<div class="wp-block-column" style="flex-basis:54%"><!-- wp:paragraph {"style":{"typography":{"lineHeight":"1.15"}},"fontSize":"x-large","fontFamily":"heading"} -->
<p class="has-heading-font-family has-x-large-font-size" style="line-height:1.15">Seit Generationen turnt Hötting bei uns: <mark class="tvfh-tag">Kinder</mark>, <mark class="tvfh-tag">Jugend</mark>, <mark class="tvfh-tag">Erwachsene</mark> und <mark class="tvfh-tag is-red">Senioren</mark>. Unter einem Dach, am Fuß der Nordkette.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"style":{"spacing":{"margin":{"top":"var:preset|spacing|30"}}}} -->
<div class="wp-block-buttons" style="margin-top:var(--wp--preset--spacing--30)"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/angebot-programm/">Turnstunde finden</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="/unser-verein/vereinsgeschichte/">Zur Chronik</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->

<!-- wp:image {"width":"9rem","sizeSlug":"full","className":"tvfh-stamp","style":{"spacing":{"margin":{"top":"var:preset|spacing|40"}}}} -->
<figure class="wp-block-image size-full is-resized tvfh-stamp" style="margin-top:var(--wp--preset--spacing--40)"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/stempel.svg' ) ); ?>" alt="Stempel: Turnen ist mehr, seit [Jahr]" style="width:9rem"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"46%"} -->
<div class="wp-block-column" style="flex-basis:46%"><!-- wp:group {"className":"is-style-ticket","style":{"spacing":{"padding":{"top":"0.75rem","bottom":"0.75rem","left":"0.75rem","right":"0.75rem"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket" style="padding-top:0.75rem;padding-right:0.75rem;padding-bottom:0.75rem;padding-left:0.75rem"><!-- wp:html -->
<div class="starter-scene" data-starter-scene="rings" style="aspect-ratio:4/4.4"><div class="starter-scene__fallback"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/ringe.svg' ) ); ?>" alt="" width="600" height="600"></div></div>
<!-- /wp:html -->

<!-- wp:paragraph {"className":"tvfh-caption"} -->
<p class="tvfh-caption"><strong>Abb. 1</strong> · Die Ringe. Seit Generationen das Herzstück jeder Turnstunde in Hötting.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
