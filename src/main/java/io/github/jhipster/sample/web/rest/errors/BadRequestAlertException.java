package io.github.jhipster.sample.web.rest.errors;

import java.io.Serial;
import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.web.ErrorResponseException;
import tech.jhipster.web.rest.errors.ProblemDetailWithCause;
import tech.jhipster.web.rest.errors.ProblemDetailWithCause.ProblemDetailWithCauseBuilder;

@SuppressWarnings("java:S110") // Inheritance tree of classes should not be too deep
public class BadRequestAlertException extends ErrorResponseException {

    @Serial
    private static final long serialVersionUID = 1L;

    private final String entityName;

    private final String errorKey;

    public BadRequestAlertException(String defaultMessage, String entityName, String errorKey) {
        this(ErrorConstants.DEFAULT_TYPE, defaultMessage, entityName, errorKey);
    }

    public BadRequestAlertException(URI type, String defaultMessage, String entityName, String errorKey) {
        super(
            HttpStatus.BAD_REQUEST,
            ProblemDetailWithCauseBuilder.instance()
                .withStatus(HttpStatus.BAD_REQUEST.value())
                .withType(type)
                .withTitle(defaultMessage)
                .withProperty("message", "error." + errorKey)
                .withProperty("params", entityName)
                .build(),
            null
        );
        this.entityName = entityName;
        this.errorKey = errorKey;
    }

    public String getEntityName() {
        return entityName;
    }

    public String getErrorKey() {
        return errorKey;
    }

    public ProblemDetailWithCause getProblemDetailWithCause() {
        return (ProblemDetailWithCause) this.getBody();
    }

    public static BadRequestAlertException idinvalid(String entityName) {
        return new BadRequestAlertException("Invalid id", entityName, "idinvalid");
    }

    public static BadRequestAlertException idnull(String entityName) {
        return new BadRequestAlertException("Invalid id", entityName, "idnull");
    }

    public static BadRequestAlertException idnotfound(String entityName) {
        return new BadRequestAlertException("Entity not found", entityName, "idnotfound");
    }

    public static BadRequestAlertException idexists(String entityName) {
        return new BadRequestAlertException("A " + entityName + " with this id already exists", entityName, "idexists");
    }

    public static BadRequestAlertException notsortable(String entityName, String property) {
        return new BadRequestAlertException("A " + entityName + " cannot be sorted by " + property, entityName, "notsortable");
    }
}
