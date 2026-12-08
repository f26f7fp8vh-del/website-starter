<?php
/**
 * Title: Chronik – Titelseite (Teaser)
 * Slug: tvfh/chronik-teaser
 * Categories: starter-sections
 * Description: Zeitungs-Titelseite mit Fraktur-Kopf, Spalten, Archivfoto und Tuschezeichnung.
 */
?>
<!-- wp:group {"align":"full","backgroundColor":"white","style":{"spacing":{"padding":{"top":"var:preset|spacing|50","bottom":"var:preset|spacing|60","left":"var:preset|spacing|30","right":"var:preset|spacing|30"}}},"layout":{"type":"constrained","contentSize":"1320px"}} -->
<div class="wp-block-group alignfull has-white-background-color has-background" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--30);padding-bottom:var(--wp--preset--spacing--60);padding-left:var(--wp--preset--spacing--30)"><!-- wp:group {"className":"tvfh-masthead","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-masthead"><!-- wp:separator {"className":"tvfh-masthead__rule is-style-wide"} -->
<hr class="wp-block-separator has-alpha-channel-opacity tvfh-masthead__rule is-style-wide"/>
<!-- /wp:separator -->

<!-- wp:heading {"textAlign":"center","className":"tvfh-masthead__title"} -->
<h2 class="wp-block-heading has-text-align-center tvfh-masthead__title">Höttinger Turn-Chronik</h2>
<!-- /wp:heading -->

<!-- wp:columns {"isStackedOnMobile":false,"className":"tvfh-masthead__info"} -->
<div class="wp-block-columns is-not-stacked-on-mobile tvfh-masthead__info"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Jahrgang [Jahr]</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Organ des Friesen Hötting TurnVereins</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Preis: ein Purzelbaum</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->

<!-- wp:columns {"style":{"spacing":{"margin":{"top":"var:preset|spacing|40"},"blockGap":{"left":"var:preset|spacing|40"}}}} -->
<div class="wp-block-columns" style="margin-top:var(--wp--preset--spacing--40)"><!-- wp:column {"width":"62%"} -->
<div class="wp-block-column" style="flex-basis:62%"><!-- wp:heading {"level":3,"fontSize":"display"} -->
<h3 class="wp-block-heading has-display-font-size">Wia's ang'fangt hat.</h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"is-style-dropcap","style":{"spacing":{"margin":{"top":"var:preset|spacing|30"}}}} -->
<p class="is-style-dropcap" style="margin-top:var(--wp--preset--spacing--30)">Im Jahr [Gründungsjahr] trafen sich in Hötting ein paar Turnbegeisterte und gründeten einen Verein, der bis heute besteht. Hier erzählt ihr in wenigen Sätzen, wer die Gründer waren, wo die erste Turnstunde stattfand und was den Verein über Generationen zusammengehalten hat. Kurz, persönlich und gerne mit einer Anekdote, wie sie in Hötting erzählt wird.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"style":{"spacing":{"margin":{"top":"var:preset|spacing|30"}}}} -->
<div class="wp-block-buttons" style="margin-top:var(--wp--preset--spacing--30)"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/unser-verein/vereinsgeschichte/">Die ganze Chronik lesen</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"38%"} -->
<div class="wp-block-column" style="flex-basis:38%"><!-- wp:image {"sizeSlug":"large","className":"is-style-clipping starter-reveal"} -->
<figure class="wp-block-image size-large is-style-clipping starter-reveal"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/archiv.svg' ) ); ?>" alt="Historisches Vereinsfoto (Platzhalter)"/><figcaption class="wp-element-caption"><strong>Abb. 2</strong> · Die Riege von [Jahr] vor dem alten Turnerheim.</figcaption></figure>
<!-- /wp:image -->

<!-- wp:image {"sizeSlug":"full","className":"tvfh-ink","style":{"spacing":{"margin":{"top":"var:preset|spacing|40"}}}} -->
<figure class="wp-block-image size-full tvfh-ink" style="margin-top:var(--wp--preset--spacing--40)"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/img/nordkette.svg' ) ); ?>" alt="Zeichnung: Nordkette über Hötting"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
