package org.esupportail.esupsignature.service.security.shib;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.web.authentication.preauth.RequestHeaderAuthenticationFilter;

import java.io.IOException;

public class ShibRequestHeaderAuthenticationFilter extends RequestHeaderAuthenticationFilter {

	private String credentialsRequestHeader4thisClass;

	/**
	 * Les web services /ws/** s’authentifient par IP + x-api-key, pas par l’entête SSO.
	 * Sans cette exclusion, certains POST (ex. multipart) peuvent déclencher une session SSO
	 * et une redirection 302 vers /user — ce qui casse les appels passant par le proxy Vite (CORS).
	 */
	@Override
	public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
			throws IOException, ServletException {
		if (request instanceof HttpServletRequest httpRequest) {
			String uri = httpRequest.getRequestURI();
			if (uri.contains("/ws/") || uri.contains("/actuator/")) {
				chain.doFilter(request, response);
				return;
			}
		}
		super.doFilter(request, response, chain);
	}

	@Override
    protected Object getPreAuthenticatedCredentials(HttpServletRequest request) {
		String credentials = null;
        if (credentialsRequestHeader4thisClass != null) {
        	credentials = request.getHeader(credentialsRequestHeader4thisClass);
        }
        if(credentials == null) {
        	return "N/A"; 
        } else {
        	return credentials;
        }
    }
	
    public void setCredentialsRequestHeader(String credentialsRequestHeader) {
        super.setCredentialsRequestHeader(credentialsRequestHeader);
        this.credentialsRequestHeader4thisClass = credentialsRequestHeader;
    }

}
