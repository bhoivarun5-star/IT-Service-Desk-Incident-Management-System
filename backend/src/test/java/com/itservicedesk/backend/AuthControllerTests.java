package com.itservicedesk.backend;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class AuthControllerTests {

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
	void shouldReturnRegistrationOptions() throws Exception {
		mockMvc.perform(get("/api/auth/options"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.departments").isArray())
				.andExpect(jsonPath("$.roles").isArray());
	}

	@Test
	void shouldRegisterLoginAndVerifyMeEndpoint() throws Exception {
		String registerJson = """
				{
				  "fullName": "Alex Morgan",
				  "email": "alex.morgan@company.com",
				  "mobileNumber": "+1 555-019-2834",
				  "department": "IT Support",
				  "role": "IT_SUPPORT_AGENT",
				  "password": "Password@123",
				  "confirmPassword": "Password@123"
				}
				""";

		mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(registerJson))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.fullName").value("Alex Morgan"))
				.andExpect(jsonPath("$.email").value("alex.morgan@company.com"))
				.andExpect(jsonPath("$.role").value("IT_SUPPORT_AGENT"));

		// Duplicate email should return 409 Conflict
		mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(registerJson))
				.andExpect(status().isConflict());

		// Login with registered credentials should succeed and issue JWT token
		String loginJson = """
				{
				  "email": "alex.morgan@company.com",
				  "password": "Password@123"
				}
				""";

		MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(loginJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.email").value("alex.morgan@company.com"))
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andReturn();

		JsonNode loginNode = objectMapper.readTree(loginResult.getResponse().getContentAsString());
		String token = loginNode.get("token").asString();

		// Unauthenticated /api/auth/me should be rejected with 401
		mockMvc.perform(get("/api/auth/me"))
				.andExpect(status().isUnauthorized());

		// Authenticated /api/auth/me with Bearer token should succeed
		mockMvc.perform(get("/api/auth/me")
						.header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.email").value("alex.morgan@company.com"));
	}

	@Test
	void shouldRejectNonExistentOrWrongPasswordLogin() throws Exception {
		String unknownUserJson = """
				{
				  "email": "nobody@company.com",
				  "password": "Password@123"
				}
				""";

		mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(unknownUserJson))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.message").value("Invalid email address or password."));
	}

	@Test
	void shouldRejectMismatchedPasswords() throws Exception {
		String invalidJson = """
				{
				  "fullName": "Jane Doe",
				  "email": "jane.doe@company.com",
				  "mobileNumber": "9876543210",
				  "department": "Engineering",
				  "role": "END_USER",
				  "password": "Password@123",
				  "confirmPassword": "Different@123"
				}
				""";

		mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(invalidJson))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("Password and confirm password do not match."));
	}
}
