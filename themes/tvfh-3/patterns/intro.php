<?php
/**
 * Title: Intro – Turnhalle, Schriftzug, Zoom in die Halle
 * Slug: tvfh/intro
 * Categories: starter-pages
 * Description: Startbild über die volle Breite. Beim Scrollen fährt die Kamera durch die Tür in die Halle. Außenbild und Hallenbild (oder Video) im Editor austauschen.
 */
?>
<!-- wp:group {"align":"full","className":"tvfh-intro","layout":{"type":"default"}} -->
<div class="wp-block-group alignfull tvfh-intro"><!-- wp:group {"className":"tvfh-intro__stage","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-intro__stage"><!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"tvfh-intro__outside"} -->
<figure class="wp-block-image size-full tvfh-intro__outside"><img src="<?php echo esc_url( tvfh_img( 'aussen', 2400 ) ); ?>" alt="Die Turnhalle von außen (Beispielfoto)"/></figure>
<!-- /wp:image -->

<!-- wp:group {"className":"tvfh-intro__title","layout":{"type":"default"}} -->
<div class="wp-block-group tvfh-intro__title"><!-- wp:paragraph {"className":"tvfh-intro__script"} -->
<p class="tvfh-intro__script">Friesen</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1,"className":"tvfh-intro__top"} -->
<h1 class="wp-block-heading tvfh-intro__top">Turnverein</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"tvfh-intro__claim"} -->
<p class="tvfh-intro__claim">Turnen, springen und schwingen mitten in Hötting. Für Kinder, Jugendliche, Erwachsene und Senioren.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"tvfh-intro__bottom"} -->
<p class="tvfh-intro__bottom">Hötting</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"tvfh-intro__hint"} -->
<p class="tvfh-intro__hint">Scrollen &amp; reinkommen</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:cover {"url":"<?php echo esc_url( tvfh_img( 'halle', 2400 ) ); ?>","dimRatio":40,"overlayColor":"night","isUserOverlayColor":true,"minHeight":100,"minHeightUnit":"%","contentPosition":"bottom left","className":"tvfh-intro__inside","layout":{"type":"constrained","contentSize":"1360px"}} -->
<div class="wp-block-cover has-custom-content-position is-position-bottom-left tvfh-intro__inside" style="min-height:100%"><img class="wp-block-cover__image-background" alt="" src="<?php echo esc_url( tvfh_img( 'halle', 2400 ) ); ?>" data-object-fit="cover"/><span aria-hidden="true" class="wp-block-cover__background has-night-background-color has-background-dim-40 has-background-dim"></span><div class="wp-block-cover__inner-container"><!-- wp:paragraph {"className":"is-style-script"} -->
<p class="is-style-script">Willkommen in der Halle</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"className":"tvfh-intro__inside-title","fontSize":"display"} -->
<h2 class="wp-block-heading tvfh-intro__inside-title has-display-font-size">Spring rein.</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"tvfh-intro__inside-text"} -->
<p class="tvfh-intro__inside-text">Ob du zum ersten Mal auf der Matte stehst oder an den Ringen schwingst: Bei uns findest du eine Gruppe, die zu dir passt.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"className":"is-style-arrow tvfh-btn-light"} -->
<div class="wp-block-button is-style-arrow tvfh-btn-light"><a class="wp-block-button__link wp-element-button" href="/angebot-programm/">Angebot entdecken</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline tvfh-btn-ghost"} -->
<div class="wp-block-button is-style-outline tvfh-btn-ghost"><a class="wp-block-button__link wp-element-button" href="/mitglied-werden/">Mitglied werden</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div></div>
<!-- /wp:cover --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
