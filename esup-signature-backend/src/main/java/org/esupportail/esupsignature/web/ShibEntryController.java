package org.esupportail.esupsignature.web;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Point d’entrée après authentification préalable Shibboleth (filtre + headers).
 * Sans ce mapping, {@code GET /login/shibentry} est traité comme une ressource statique
 * → {@link org.springframework.web.servlet.resource.NoResourceFoundException}.
 */
@Controller
@ConditionalOnProperty(prefix = "security.shib", name = "principal-request-header")
public class ShibEntryController {

	@GetMapping("/login/shibentry")
	public String shibLoginRedirection() {
		return "redirect:/user";
	}
}
