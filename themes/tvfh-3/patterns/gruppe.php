<?php
/**
 * Title: Angebot – Gruppenseite
 * Slug: tvfh/gruppe
 * Categories: starter-pages
 * Description: Vorlage für eine Angebotsseite mit Einleitung, Trainingszeiten und Anmeldung. "[Gruppe]" ersetzen.
 */
?>
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:columns {"style":{"spacing":{"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns"><!-- wp:column {"width":"58%"} -->
<div class="wp-block-column" style="flex-basis:58%"><!-- wp:paragraph {"className":"is-style-lead"} -->
<p class="is-style-lead">Kurze Einleitung zum Angebot [Gruppe]: Was erwartet die Teilnehmer:innen, und was macht diese Gruppe besonders?</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Hier ist Platz für eine ausführlichere Beschreibung: Inhalte der Stunde, Ziele, was man mitbringen sollte und wie eine Schnupperstunde abläuft.</p>
<!-- /wp:paragraph -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Trainingszeiten</h2>
<!-- /wp:heading -->

<!-- wp:table {"className":"starter-reveal"} -->
<figure class="wp-block-table starter-reveal"><table class="has-fixed-layout"><thead><tr><th>Tag</th><th>Uhrzeit</th><th>Gruppe</th><th>Ort</th></tr></thead><tbody><tr><td>Montag</td><td>16:00–17:00</td><td>[Gruppe] 1</td><td>Turnhalle [Ort]</td></tr><tr><td>Mittwoch</td><td>17:00–18:30</td><td>[Gruppe] 2</td><td>Vereinshaus</td></tr></tbody></table></figure>
<!-- /wp:table -->

<!-- wp:paragraph {"fontSize":"small","textColor":"muted"} -->
<p class="has-muted-color has-text-color has-small-font-size">In den Schulferien finden keine Turnstunden statt, außer es ist im Jahresprogramm anders angegeben.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"42%"} -->
<div class="wp-block-column" style="flex-basis:42%"><!-- wp:image {"sizeSlug":"large","style":{"border":{"radius":"24px"}}} -->
<figure class="wp-block-image size-large has-custom-border"><img src="<?php echo esc_url( tvfh_img( 'kinder' ) ); ?>" alt="Beispielfoto [Gruppe] (wird durch ein eigenes Foto ersetzt)" style="border-radius:24px"/></figure>
<!-- /wp:image -->

<!-- wp:group {"className":"is-style-ticket","layout":{"type":"default"}} -->
<div class="wp-block-group is-style-ticket"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Auf einen Blick</h3>
<!-- /wp:heading -->

<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li><strong>Alter:</strong> [Altersgruppe]</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><strong>Trainer:in:</strong> [Name]</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><strong>Mitbringen:</strong> Sportkleidung, Trinkflasche</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><strong>Schnupperstunde:</strong> kostenlos</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"width":100} -->
<div class="wp-block-button has-custom-width wp-block-button__width-100"><a class="wp-block-button__link wp-element-button" href="/mitglied-werden/">Jetzt anmelden</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
