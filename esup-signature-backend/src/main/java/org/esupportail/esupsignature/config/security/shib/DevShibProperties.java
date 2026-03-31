package org.esupportail.esupsignature.config.security.shib;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "security.shib.dev")
public class DevShibProperties {

	/**
	 * If true, each session will use user attributes defined here ; use it only for development/test purposes !
	 */
	private Boolean enable = false;
	
	/**
	 * Eppn (user id) used for each sessions.
	 */
	private String eppn = "testju@esup-portail.org";
	
	/**
	 * Email address used for each sessions.
	 */
	private String mail = "justin.test@esup-portail.org";
	
	
	/**
	 * Family name used for each sessions.
	 */
	private String sn = "Test";
	
	/**
	 * First name used for each sessions.
	 */
	private String givenName = "Justin";

	/**
	 * Valeur de l’en-tête « groupes » (ex. MEMBER) pour les tests : doit contenir une clé de
	 * {@code security.web.mapping-groups-roles} (ex. {@code for.esup-signature.admin} → ROLE_ADMIN).
	 */
	private String member = "for.esup-signature.admin;for.esup-signature.user";

	/** Nom de l’en-tête credentials (identique à {@code security.shib.credentials-request-header}). */
	private String credentialsHeader = "MEMBER";

	public Boolean getEnable() {
		return enable;
	}

	public void setEnable(Boolean enable) {
		this.enable = enable;
	}

	public String getEppn() {
		return eppn;
	}

	public void setEppn(String eppn) {
		this.eppn = eppn;
	}

	public String getMail() {
		return mail;
	}
	
	public void setMail(String mail) {
		this.mail = mail;
	}

	public String getSn() {
		return sn;
	}

	public void setSn(String sn) {
		this.sn = sn;
	}

	public String getGivenName() {
		return givenName;
	}

	public void setGivenName(String givenName) {
		this.givenName = givenName;
	}

	public String getMember() {
		return member;
	}

	public void setMember(String member) {
		this.member = member;
	}

	public String getCredentialsHeader() {
		return credentialsHeader;
	}

	public void setCredentialsHeader(String credentialsHeader) {
		this.credentialsHeader = credentialsHeader;
	}

}
