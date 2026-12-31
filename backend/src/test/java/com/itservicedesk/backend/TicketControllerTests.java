package com.itservicedesk.backend;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class TicketControllerTests {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    void shouldLoadStarterTicketsAndCreateNewTicket() throws Exception {
        String registerJson = """
                {
                  "fullName": "Varun Bhoi",
                  "email": "varun.ticket@company.com",
                  "mobileNumber": "9876543210",
                  "department": "Engineering",
                  "role": "END_USER",
                  "password": "Password@123",
                  "confirmPassword": "Password@123"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "varun.ticket@company.com",
                                  "password": "Password@123"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode loginNode = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginNode.get("token").asString();

        mockMvc.perform(get("/api/tickets/my")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.total").value(0))
                .andExpect(jsonPath("$.tickets.length()").value(0));

        mockMvc.perform(post("/api/tickets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "issueTitle": "Laptop battery drains fast",
                                  "category": "Hardware",
                                  "priority": "High",
                                  "description": "Battery drops from 100% to 20% in 30 minutes."
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.issueTitle").value("Laptop battery drains fast"))
                .andExpect(jsonPath("$.status").value("Open"));

        MockMultipartFile file = new MockMultipartFile(
                "attachment",
                "screenshot.png",
                MediaType.IMAGE_PNG_VALUE,
                "fake-png-content".getBytes()
        );

        MvcResult uploadResult = mockMvc.perform(multipart("/api/tickets")
                        .file(file)
                        .param("issueTitle", "VPN timeout error")
                        .param("category", "Network")
                        .param("priority", "Medium")
                        .param("description", "VPN client disconnects after 2 minutes.")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.issueTitle").value("VPN timeout error"))
                .andExpect(jsonPath("$.attachmentName").value("screenshot.png"))
                .andReturn();

        JsonNode createdTicket = objectMapper.readTree(uploadResult.getResponse().getContentAsString());
        long createdId = createdTicket.get("id").asLong();

        mockMvc.perform(patch("/api/tickets/" + createdId + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "Resolved"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Resolved"));
    }
}
