package com.itservicedesk.backend.model;

public enum Role {
    END_USER("End User / Employee"),
    IT_SUPPORT_AGENT("IT Support Agent"),
    NETWORK_ENGINEER("Network Engineer"),
    INCIDENT_MANAGER("Incident Manager"),
    SYSTEM_ADMIN("System Administrator");

    private final String label;

    Role(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
