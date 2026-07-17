# UNIVERSITY OF NAIROBI
## FACULTY OF SCIENCE AND TECHNOLOGY
## DEPARTMENT OF COMPUTING AND INFORMATICS

# AI-DRIVEN AUTONOMOUS AGENTS FOR CUSTOMER SUPPORT IN INTERNET SERVICE PROVISION

**By**
**CALEB NZIOKA MUTHAMA**
**P15/1892/2022**

A project report submitted in partial fulfillment of the requirements for the award of the degree of Bachelor of Science in Computer Science of the University of Nairobi.

**MAY 2026**

---

## DECLARATION

I, Caleb Nzioka Muthama, hereby declare that this project report is my original work and has not been submitted for examination in any other university or institution of higher learning for the award of a degree or any other qualification.

Signature: ______________________ Date: ______________________

**Student: Caleb Nzioka Muthama — P15/1892/2022**

This project has been submitted with my approval as the University Supervisor.

Signature: ______________________ Date: ______________________

**Supervisor: [Supervisor Name]**

---

## ABSTRACT

This report presents the design, implementation, and evaluation of an AI-assisted customer support system for an Internet Service Provider (ISP). The system addresses common support needs such as connectivity faults, subscription status queries, router checks, and escalation to field support. Its main goal is to show how an AI agent can support customer service work while keeping sensitive actions controlled, traceable, and safe.

The system uses a single customer-facing support agent powered by a large language model. The agent is connected to backend support services through structured tools, allowing it to answer questions, retrieve account and device information, run router diagnostics, create support tickets, and initiate work orders. A domain-specific knowledge base is used to ground responses in relevant ISP and router information, reducing reliance on general model knowledge alone.

The implementation includes a FastAPI backend, a React-based chat interface, a staff administration dashboard, ticket and work-order management, audit logging, and integration with a physical ZLT X25 router. Safety is handled through role-based access control, prompt-injection checks, secret redaction, audit records, and customer confirmation before potentially disruptive router actions such as rebooting the device or changing network settings.

Evaluation was carried out through unit tests, integration tests, live router tests, and end-to-end support scenarios. The results show that the system can correctly identify selected router and account conditions, produce appropriate customer-facing responses, enforce confirmation for sensitive actions, and create linked support records when escalation is required. The project demonstrates the practical potential of AI agents in ISP customer support, while also highlighting limitations related to router model dependency, live network availability, and latency introduced by external AI services.

**Keywords:** Large Language Models, AI Agents, ISP Customer Support, Router Diagnostics, Knowledge Base, Tool Calling, Safe Automation

---

## ACKNOWLEDGEMENTS

I wish to express my sincere gratitude to my project supervisor for their sustained guidance, critical feedback, and technical counsel throughout the lifecycle of this project. I also extend my appreciation to the Department of Computing and Informatics for providing the academic framework within which this work was conducted. Finally, I thank my family and colleagues for their encouragement and support during the development period.

---

## TABLE OF CONTENTS

| Section | Title |
|:---|:---|
| Front Matter | Declaration |
| Front Matter | Abstract |
| Front Matter | Acknowledgements |
| Front Matter | List of Figures |
| Front Matter | List of Tables |
| Front Matter | Abbreviations and Acronyms |
| Chapter 1 | Introduction |
| 1.1 | Background |
| 1.2 | Problem Statement |
| 1.3 | Objectives |
| 1.3.1 | General Objective |
| 1.3.2 | Specific Objectives |
| 1.4 | Scope |
| 1.5 | Justification |
| 1.6 | Constraints |
| Chapter 2 | Literature Review |
| 2.1 | Theoretical Foundation |
| 2.1.1 | Large Language Models |
| 2.1.2 | Tool Use and Function Calling in LLMs |
| 2.1.3 | Retrieval-Augmented Generation (RAG) |
| 2.1.4 | Model Context Protocol (MCP) |
| 2.2 | Review of Existing Systems |
| 2.2.1 | Customer Relationship Management (CRM) Systems |
| 2.2.2 | Answer Bots |
| 2.2.3 | Conversational AI Agents |
| 2.2.4 | Comparative Analysis and Research Gap |
| Chapter 3 | System Analysis and Design |
| 3.1 | System Development Methodology |
| 3.2 | Requirements Analysis |
| 3.2.1 | Functional Requirements |
| 3.2.2 | Non-Functional Requirements |
| 3.3 | System Design |
| 3.3.1 | High-Level System Architecture |
| 3.3.2 | Use Case Diagrams |
| 3.3.3 | Agent Orchestration |
| 3.3.4 | Agent State Machine |
| 3.3.5 | Database Design - Entity-Relationship Diagrams |
| 3.3.6 | Deployment Diagram |
| 3.3.7 | Technology Stack |
| 3.4 | Project Schedule |
| Chapter 4 | Implementation |
| 4.1 | Development Environment |
| 4.2 | Backend Architecture |
| 4.2.1 | Authentication and Authorisation |
| 4.2.2 | Accounts and Device Management |
| 4.2.3 | Network Operations and Router Integration |
| 4.2.4 | Billing |
| 4.2.5 | Support Tickets |
| 4.2.6 | Technician Operations |
| 4.2.7 | Connectivity Diagnostics |
| 4.2.8 | Confirmation Gateway |
| 4.2.9 | Real-Time Event System |
| 4.3 | MCP Tool Integration Architecture |
| 4.4 | Single-Agent Support Architecture |
| 4.4.1 | Runtime Skill Injection |
| 4.5 | Safety and Guardrails Architecture |
| 4.6 | Knowledge Base and RAG Pipeline |
| 4.7 | Frontend Architecture |
| Chapter 5 | Testing and Evaluation |
| 5.1 | Testing Methodology |
| 5.2 | Unit Test Results |
| 5.3 | Integration Test Results |
| 5.4 | Live Hardware Test Coverage |
| 5.5 | End-to-End Scenario Testing and Evaluation |
| 5.6 | Discussion |
| Chapter 6 | Conclusions and Recommendations |
| 6.1 | Summary of Achievements |
| 6.2 | Challenges Encountered |
| 6.3 | Limitations |
| 6.4 | Recommendations for Future Work |
| References | References |
| Appendices | Appendices |
| Appendix A | User Manual |
| Appendix B | Critical Code Excerpts |
| Appendix C | UI Snapshot Placeholders |

## LIST OF FIGURES

| Figure | Title |
|:---|:---|
| Figure 3.1 | High-level system architecture showing component relationships across the three-tier architecture |
| Figure 3.2a | Customer use cases |
| Figure 3.2b | Staff agent use cases |
| Figure 3.2c | Administrator use cases |
| Figure 3.3a | High-level sequence diagram for a customer support interaction turn |
| Figure 3.3b | Agent and tool orchestration flowchart |
| Figure 3.4 | Agent session state machine diagram |
| Figure 3.5a | Identity and accounts entity-relationship diagram |
| Figure 3.5b | Agent orchestration entity-relationship diagram |
| Figure 3.5c | Support operations entity-relationship diagram |
| Figure 3.5d | Knowledge base and billing entity-relationship diagram |
| Figure 3.6 | System deployment diagram |
| Figure 4.1 | Router integration architecture showing authentication lifecycle and operation paths |
| Figure 4.2 | SMS-based billing pipeline |
| Figure 4.3 | Connectivity diagnostics pipeline |
| Figure 4.4 | WebSocket-based confirmation cycle for mutating operations |
| Figure 4.5 | MCP tool invocation architecture |
| Figure 4.6 | Single-agent topology with backend-owned diagnostics and management tools |
| Figure 4.7 | Multi-layered guardrail architecture |
| Figure 4.8 | RAG pipeline architecture |
| Figure 5.1 | Two-phase testing strategy |
| Figure C.1 | Customer chat diagnostic flow |
| Figure C.2 | Router action confirmation modal |
| Figure C.3 | Staff dashboard overview |
| Figure C.4 | Staff ticket timeline with tool calls and audit events |
| Figure C.5 | Work order detail and technician dispatch record |
| Figure C.6 | Knowledge base document management view |
| Figure C.7 | Support skill editor and activation controls |

## LIST OF TABLES

| Table | Title |
|:---|:---|
| Table 2.1 | Comparative feature analysis of customer support systems |
| Table 3.1 | System technology stack |
| Table 3.2 | Project schedule |
| Table 5.1 | Unit test results - 147 tests, 100% pass rate |
| Table 5.2 | Integration test results - 9 tests, 100% pass rate |
| Table 5.3 | End-to-end scenario test results - 12 scenarios passed, 0 failed |

---

## ABBREVIATIONS AND ACRONYMS

| Abbreviation | Full Form |
|:---|:---|
| AI | Artificial Intelligence |
| API | Application Programming Interface |
| CRUD | Create, Read, Update, Delete |
| DNS | Domain Name System |
| ER | Entity-Relationship |
| FAISS | Facebook AI Similarity Search |
| HTTP | Hypertext Transfer Protocol |
| ISP | Internet Service Provider |
| JSON | JavaScript Object Notation |
| JWT | JSON Web Token |
| LAN | Local Area Network |
| LLM | Large Language Model |
| MCP | Model Context Protocol |
| NLP | Natural Language Processing |
| ORM | Object-Relational Mapping |
| RAG | Retrieval-Augmented Generation |
| REST | Representational State Transfer |
| SDK | Software Development Kit |
| SPA | Single-Page Application |
| SQL | Structured Query Language |

| UML | Unified Modeling Language |
| WAN | Wide Area Network |

---

## CHAPTER 1: INTRODUCTION

### 1.1 Background

Customer support constitutes a critical operational function within service-oriented enterprises, encompassing the technical assistance provided to enable customers to effectively utilise products and services. In the telecommunications sector, where service availability is paramount, the quality and responsiveness of support operations directly influence customer retention, brand perception, and revenue sustainability. Empirical research by Salesforce (2021) indicates that approximately 90% of customers report increased likelihood of repeat engagement following positive support experiences, while 73% will migrate to competitor services after a mean of 2.2 unsatisfactory interactions.

Contemporary customer support paradigms remain predominantly reliant on human agents to process high volumes of repetitive, low-complexity queries. This dependency introduces fundamental scalability limitations: support capacity scales linearly with headcount, operational costs grow proportionally, and response quality exhibits variability across individual agents and peak-load periods. Post-purchase product support compounds these challenges, as it is typically delivered through static documentation — user manuals, FAQ repositories, and knowledge bases — that is difficult to navigate and fails to adapt to individual user contexts or technical proficiency levels.

Existing automation solutions, including Customer Relationship Management (CRM) systems, rule-based answer bots, and conversational chatbots, address subsets of these limitations but do not deliver comprehensive autonomous support. CRM tools consolidate customer data and streamline agent workflows but still require human operators in the resolution loop. Answer bots leverage natural language processing to surface relevant documentation but cannot perform actions on internal systems. Conversational chatbots, while capable of maintaining coherent dialogue, operate under constrained action spaces and primarily deflect informational queries rather than resolving them end-to-end.

Recent advances in Large Language Models (LLMs) have introduced tool-calling capabilities that fundamentally alter this landscape. Through structured function invocation, LLMs can now interact with external systems — executing database queries, invoking APIs, and performing administrative operations — within defined safety boundaries (Schick et al., 2023). When combined with Retrieval-Augmented Generation (RAG) for factually grounded responses (Lewis et al., 2020) and standardised tool integration protocols such as the Model Context Protocol (MCP), it becomes feasible to construct AI agents that transcend informational assistance to deliver safe, auditable, action-oriented customer support at scale.

### 1.2 Problem Statement

Traditional customer support architectures exhibit a fundamental tension between service quality and operational scalability. Human-agent-dependent models produce high-quality, contextualised responses but cannot scale cost-effectively to meet growing demand. Existing automation solutions scale efficiently but are constrained to informational query deflection and lack the capability to perform structured, context-aware actions across heterogeneous internal systems.

Consequently, there exists a significant capability gap between the current state of customer support automation and the requirements of modern service enterprises for fast, personalised, action-oriented support that can resolve queries autonomously while maintaining safety, auditability, and the ability to escalate to human operators when automated resolution is not feasible.

### 1.3 Objectives

#### 1.3.1 General Objective

To design, implement, and evaluate an autonomous AI agent system capable of delivering end-to-end customer support through safe, auditable interactions with internal enterprise systems, augmented by domain-specific knowledge retrieval.

#### 1.3.2 Specific Objectives

1. To investigate the tool-calling capabilities of Large Language Models and their applicability to structured interaction with enterprise systems.
2. To select and characterise a domain-specific use case for system development and evaluation.
3. To construct and index a domain-specific knowledge base for Retrieval-Augmented Generation.
4. To develop a single-agent support architecture with deterministic backend context injection and bounded management tools.
5. To implement a natural language conversational interface enabling text-based user interaction.
6. To integrate safe, permission-gated tool-calling functionality enabling agents to execute bounded operations on internal and external systems.
7. To develop a comprehensive testing and evaluation framework to assess system performance across response quality, safety, and latency dimensions.

### 1.4 Scope

This project encompasses the design, implementation, and evaluation of a prototype AI agent system within the domain of Internet Service Provider (ISP) customer support. The system scope includes:

- Conversational interaction through a text-based interface.
- Retrieval-Augmented Generation grounded in indexed domain knowledge.
- Autonomous execution of diagnostic, administrative, and configuration operations on internal systems.
- Structured escalation to human support agents with preservation of conversational context.

The system integrates with a physical ZLT X25 router via its HTTP administrative API for network operations, while other enterprise subsystems (customer accounts, billing, support tickets, work orders) are implemented as database-backed services with full audit trails. The project is constrained to the English language and requires backend deployment on the same local area network as the target router hardware.

### 1.5 Justification

This project addresses a demonstrable need in the telecommunications and technology service sectors for intelligent support automation that can operate beyond informational query deflection. By demonstrating that LLM-based agents can safely and autonomously perform diagnostic, administrative, and configuration actions — constrained by multi-layered guardrails, role-based permissions, and confirmation-gated mutation protocols — this work illustrates a viable path toward dramatically reducing support operational costs while simultaneously improving service availability and consistency.

For ISP customers specifically, the capability to receive immediate, context-aware troubleshooting incorporating real-time router diagnostics, billing verification, and technician dispatch — without awaiting human agent availability — represents a substantive improvement over existing support delivery models.

### 1.6 Constraints

1. **Data constraints:** The knowledge base is constructed from publicly available and manually prepared documentation relevant to the selected use case.
2. **Network constraints:** Router integration requires stable local network connectivity; network latency affects diagnostic response times.
3. **Hardware constraints:** The backend server must reside on the same local area network as the ZLT X25 router, as remote administrative access is not implemented.
4. **API cost constraints:** LLM inference is performed via the OpenAI API, which incurs per-request costs that constrain evaluation volume.

---

## CHAPTER 2: LITERATURE REVIEW

### 2.1 Theoretical Foundation

#### 2.1.1 Large Language Models

Large Language Models are deep neural networks based on the Transformer architecture (Vaswani et al., 2017) that are pre-trained on extensive text corpora through self-supervised learning objectives. The Transformer's multi-head self-attention mechanism enables these models to capture long-range contextual dependencies within input sequences, facilitating coherent text generation, semantic understanding, and cross-domain generalisation. Contemporary models such as GPT-4 (OpenAI, 2023) extend this foundation with instruction tuning and reinforcement learning from human feedback (RLHF), producing outputs aligned with human intent across diverse natural language tasks.

Within the context of this project, LLMs serve as the reasoning engine for autonomous support agents — interpreting customer queries, formulating diagnostic strategies, and generating contextually appropriate responses.

#### 2.1.2 Tool Use and Function Calling in LLMs

A pivotal development in LLM capability is the introduction of structured tool use, wherein models are trained to determine when external tool invocation is necessary and to emit structured function calls with typed parameters (Schick et al., 2023). This mechanism transforms LLMs from passive text generators into active agents capable of interacting with external systems, databases, and APIs.

The tool-calling paradigm operates through a defined contract: the model receives tool definitions (name, description, parameter schema), reasons about which tool is relevant to the current context, emits a structured invocation request, receives the tool's return value, and incorporates the result into subsequent reasoning. This project implements tool calling through the Model Context Protocol, which standardises tool definition, registration, invocation, and result handling.

#### 2.1.3 Retrieval-Augmented Generation (RAG)

Retrieval-Augmented Generation (Lewis et al., 2020) addresses the fundamental limitation of parametric language models: their inability to access information beyond the training corpus, leading to factual hallucination. RAG architectures augment the generation process by first retrieving relevant passages from an external knowledge store, then conditioning the model's output on both the query and the retrieved evidence.

This project implements a RAG pipeline consisting of: (i) document ingestion and section-level parsing, (ii) fixed-size overlapping chunk generation, (iii) dense vector embedding using sentence-transformers (all-MiniLM-L6-v2), (iv) approximate nearest-neighbour retrieval via FAISS IndexFlatIP, and (v) section-level result expansion for contextual completeness.

#### 2.1.4 Model Context Protocol (MCP)

The Model Context Protocol is an open specification for connecting AI models to external data sources and tools through a standardised interface. MCP defines a server-client architecture in which tools are registered with typed input/output schemas, enabling language models to discover and invoke tools through a uniform contract. By decoupling tool implementations from agent logic, MCP enables independent development, testing, and versioning of tool capabilities.

In this project, MCP serves as the exclusive interface between agent reasoning and all backend service operations, ensuring that every tool invocation passes through a single auditable control plane.



### 2.2 Review of Existing Systems

#### 2.2.1 Customer Relationship Management (CRM) Systems

CRM platforms such as Salesforce Service Cloud and Zoho CRM consolidate customer data, interaction history, and support workflows into unified interfaces. Salesforce Einstein for Service (Salesforce, n.d.) augments traditional CRM functionality with AI-powered case classification, response suggestions, and workflow automation. These systems reduce First Response Time and improve agent productivity through contextual data presentation.

However, CRM systems fundamentally retain the human agent in the resolution loop. They optimise agent efficiency but do not autonomously resolve customer issues. Scaling support capacity still requires proportional increases in human staffing, and Average Handling Time remains bounded by human cognitive throughput.

#### 2.2.2 Answer Bots

Answer bots, exemplified by Zendesk Answer Bot (Zendesk, n.d.), employ natural language understanding to match customer queries against a pre-existing knowledge base and surface relevant articles or FAQ entries. These systems leverage machine learning classifiers trained on historical query-article associations to improve matching accuracy over time.

While effective for informational query deflection, answer bots exhibit significant limitations: they cannot perform actions on internal systems, lack conversational memory across turns, and provide no mechanism for contextual follow-up or escalation with preserved state.

#### 2.2.3 Conversational AI Agents

Contemporary conversational AI agents, such as Intercom Fin (Intercom, n.d.), represent the current state-of-the-art in automated support. These systems leverage LLMs to maintain coherent multi-turn dialogues, interpret nuanced customer intent, and generate contextually appropriate responses. They integrate with CRM data sources and can trigger predefined workflow automations.

Despite these capabilities, existing conversational agents operate under constrained action spaces. They primarily deflect informational queries and lack the autonomous tool-calling capability to interact with heterogeneous internal systems — performing diagnostics, executing configuration changes, or coordinating field service operations — that would enable true end-to-end query resolution.

#### 2.2.4 Comparative Analysis and Research Gap

Table 2.1 presents a comparative analysis of existing systems against the capabilities implemented in this project.

| Capability | CRM Systems | Answer Bots | Conversational AI | **This System** |
|:---|:---:|:---:|:---:|:---:|
| Natural language understanding | Partial | Limited | ✓ | ✓ |
| Multi-turn conversational memory | ✗ | ✗ | ✓ | ✓ |
| Knowledge base retrieval (RAG) | ✗ | ✓ | Partial | ✓ |
| Autonomous tool execution | ✗ | ✗ | ✗ | ✓ |
| Real system integration | ✗ | ✗ | ✗ | ✓ |
| Safety guardrails | N/A | N/A | Limited | ✓ |
| Comprehensive audit trail | ✓ | ✗ | Partial | ✓ |
| Human escalation with context | ✓ | ✗ | ✓ | ✓ |
| Horizontal scalability | ✗ | ✓ | ✓ | ✓ |

*Table 2.1: Comparative feature analysis of customer support systems*

The comparative analysis reveals a clear capability gap: no existing system category combines autonomous tool execution on real enterprise systems with conversational AI, knowledge-grounded responses, and multi-layered safety enforcement. This project addresses this gap through an integrated single-agent architecture with MCP-mediated tool calling, deterministic backend diagnostics, and RAG-grounded reasoning.

## CHAPTER 3: SYSTEM ANALYSIS AND DESIGN

### 3.1 System Development Methodology

This project adopted the **Agile Iterative Development** methodology, implemented as a sequence of dependency-driven increments rather than isolated theoretical sprints. This approach was appropriate because the system combined several uncertain components: conversational agent behaviour, backend service design, router integration, knowledge retrieval, safety controls, and user interfaces. Each increment produced a working subsystem that could be tested and refined before it became a dependency for the next stage.

The development cycles were structured around the actual architecture of the project:

1. **Cycle 1 - Requirements, domain scoping, and feasibility:** ISP customer support was selected as the target domain. A semi-structured interview with a Billmart Technologies customer support agent was used to ground the requirements in realistic support workflows. The ZLT X25 router was identified as the physical integration target, and the main support scenarios were defined around connectivity troubleshooting, subscription checks, safe router actions, ticket escalation, and technician dispatch.
2. **Cycle 2 - Core backend foundation:** The initial backend established authentication, role-based access control, database models, migrations, account and device records, support tickets, audit logging, and service-layer boundaries. This created the stable data foundation required before introducing agent tools.
3. **Cycle 3 - Knowledge and support procedure layer:** Product and service documents were added to the knowledge base, indexed for retrieval, and supported by staff-manageable skills. This cycle ensured that the agent would have domain-specific reference material instead of relying only on general model knowledge.
4. **Cycle 4 - Router and ISP domain services:** The ZLT X25 router client, network operations services, SMS-based billing checks, and connectivity diagnostics were implemented. This cycle converted the project from a simulated support chatbot into a system that could inspect real account, billing, and router conditions.
5. **Cycle 5 - Agent orchestration, tools, and safety controls:** The single support-agent workflow was connected to backend tools. Guardrails, context injection, secret redaction, audit records, and confirmation-gated router actions were added so that the agent could act through controlled system boundaries.
6. **Cycle 6 - Frontend and operational workflows:** The customer chat interface, WebSocket confirmation modal, staff dashboard, ticket timeline, knowledge base management screens, skills editor, and work-order views were implemented to make the backend capabilities usable by customers and staff.
7. **Cycle 7 - Integration, testing, evaluation, and documentation:** The complete system was stabilised through unit tests, integration tests, live router checks, and end-to-end scenario testing. Documentation was refined after evaluation results were available.

This ordering reflects the dependency structure of the project. The data model and backend services had to exist before tool invocation could be reliable; router services had to be implemented before diagnostics could be evaluated; confirmation controls had to be in place before exposing mutating router actions; and the frontend workflows were most useful after the backend and agent behaviours had stabilised.

### 3.2 Requirements Analysis

The system requirements were derived from the project objectives, review of existing support automation approaches, analysis of ISP customer support workflows, and a semi-structured interview with a Billmart Technologies customer support agent. The interview helped identify common support cases handled by human agents, including connectivity complaints, subscription or billing checks, router status verification, escalation to technical staff, and the need to preserve an auditable record of customer interactions. These findings informed the functional and non-functional requirements listed below.

#### 3.2.1 Functional Requirements

| ID | Requirement |
|:---|:---|
| FR-01 | The system shall authenticate users via JWT-based token authentication and enforce role-based access control across customer, agent, admin, and service identity types. |
| FR-02 | The system shall provide a natural language conversational interface supporting text-based user interaction. |
| FR-03 | The system shall classify incoming customer queries by domain category, intent, and urgency while retaining a single customer-facing support agent. |
| FR-04 | The system shall retrieve domain-specific knowledge from indexed document repositories to ground agent responses and minimise hallucination. |
| FR-05 | The system shall enable AI agents to execute bounded, permission-gated operations on internal systems through standardised tool invocation. |
| FR-06 | The system shall maintain persistent conversational sessions with message history, enabling multi-turn context-aware interactions. |
| FR-07 | The system shall identify queries exceeding automated resolution capability and escalate them to human support agents with full conversational context. |
| FR-08 | The system shall provide administrative interfaces for managing knowledge base documents, support skills, tickets, and work orders. |

#### 3.2.2 Non-Functional Requirements

| ID | Requirement |
|:---|:---|
| NFR-01 | **Security:** All tool invocations shall pass through validation guardrails; mutating operations shall require explicit confirmation and active ticket context. |
| NFR-02 | **Auditability:** Every agent action, tool invocation, and state transition shall be logged with actor identity, timestamp, and before/after state. |
| NFR-03 | **Performance:** Agent response latency shall remain within acceptable bounds under normal operating conditions. |
| NFR-04 | **Scalability:** The architecture shall support horizontal scaling through concurrent, stateless agent instances. |
| NFR-05 | **Data Privacy:** The system shall prevent exposure of sensitive data (credentials, tokens, internal identifiers) in agent-facing and customer-facing outputs. |
| NFR-06 | **Reliability:** The system shall handle gracefully invalid inputs, tool execution failures, and external service interruptions. |
| NFR-07 | **Maintainability:** The modular architecture shall permit independent updates to individual domain modules without cascading changes. |

### 3.3 System Design

#### 3.3.1 High-Level System Architecture

The system follows a three-tier client-server architecture comprising a presentation layer, application layer, and data persistence layer. Figure 3.1 presents the high-level component architecture.

```mermaid
graph TB
    subgraph "Presentation Layer"
        CUI["Customer Chat Interface<br/>(React SPA)"]
        SUI["Staff Admin Interface<br/>(React SPA)"]
    end

    subgraph "Application Layer — FastAPI Backend"
        direction TB
        AUTH["Authentication &<br/>Authorization Module"]
        ORCH["Agent Orchestrator"]

        subgraph "Agent System"
            SUPPORT["SupportAgent<br/>Single customer-facing agent"]
            CTX["Deterministic Context<br/>Builder"]
            DIAG["Diagnostics<br/>Runner"]
            CONF["Confirmation<br/>Gateway"]
        end

        subgraph "MCP Tool Layer"
            MCP_SRV["MCP Server &<br/>Tool Registry"]
            GUARD["Guardrails &<br/>Validation Engine"]
        end

        subgraph "Domain Services"
            direction LR
            ACC_SVC["Accounts"]
            BILL_SVC["Billing"]
            NET_SVC["Network Ops"]
            TKT_SVC["Tickets"]
            TECH_SVC["Technician Ops"]
            DIAG_SVC["Diagnostics"]
            KB_SVC["Knowledge Base<br/>& Skills"]
            AUD_SVC["Audit"]
        end
    end

    subgraph "Data Persistence Layer"
        direction LR
        DBMS[("PostgreSQL / SQLite<br/>(SQLAlchemy ORM)")]
        FAISS[("FAISS Vector<br/>Indexes")]
    end

    subgraph "External Systems"
        direction LR
        ROUTER["ZLT X25 Router<br/>(HTTP Admin API)"]
        OPENAI["OpenAI API<br/>(GPT Models)"]
    end

    CUI -->|"REST / WebSocket"| AUTH
    SUI -->|"REST API"| AUTH
    AUTH --> ORCH
    ORCH --> CTX
    CTX --> SUPPORT
    SUPPORT -->|"Tool Call"| MCP_SRV
    ORCH --> DIAG
    SUPPORT --> CONF
    MCP_SRV --> GUARD
    GUARD --> ACC_SVC & BILL_SVC & NET_SVC & TKT_SVC & TECH_SVC & DIAG_SVC & KB_SVC
    ACC_SVC --> DBMS
    BILL_SVC --> DBMS
    TKT_SVC --> DBMS
    TECH_SVC --> DBMS
    KB_SVC --> DBMS
    KB_SVC --> FAISS
    AUD_SVC --> DBMS
    DIAG_SVC --> DBMS
    DIAG_SVC --> NET_SVC
    NET_SVC -->|"HTTP/JSON"| ROUTER
    ORCH -->|"LLM Inference"| OPENAI
```
*Figure 3.1: High-level system architecture showing component relationships across the three-tier architecture*

#### 3.3.2 Use Case Diagrams

The system serves three actor types with distinct interaction patterns. Figures 3.2a–3.2c present the use cases for each actor.

```mermaid
graph LR
    CUST((Customer))

    subgraph "Customer Use Cases"
        UC1["Register / Login"]
        UC2["Send Text Message"]
        UC3["View Conversation<br/>History"]
        UC4["Manage Profile"]
        UC5["Approve / Reject<br/>Confirmation Prompts"]
        UC6["Receive Diagnostic<br/>Results"]
        UC7["Link Router Device"]
    end

    CUST --- UC1
    CUST --- UC2
    CUST --- UC3
    CUST --- UC4
    CUST --- UC5
    CUST --- UC6
    CUST --- UC7
```
*Figure 3.2a: Customer use cases*

```mermaid
graph LR
    STAFF((Staff Agent))

    subgraph "Staff Agent Use Cases"
        UC1["View Escalated<br/>Tickets"]
        UC2["Respond to Escalated<br/>Ticket"]
        UC3["Close / Resolve<br/>Ticket"]
        UC4["View Session<br/>Timeline"]
        UC5["View Work Orders"]
        UC6["Complete / Cancel<br/>Work Order"]
        UC7["Add Work Order<br/>Notes"]
    end

    STAFF --- UC1
    STAFF --- UC2
    STAFF --- UC3
    STAFF --- UC4
    STAFF --- UC5
    STAFF --- UC6
    STAFF --- UC7
```
*Figure 3.2b: Staff agent use cases*

```mermaid
graph LR
    ADMIN((Administrator))

    subgraph "Administrator Use Cases"
        UC1["Manage Knowledge<br/>Base Documents"]
        UC2["Manage Support<br/>Skills"]
        UC3["Activate / Deactivate<br/>Skills"]
        UC4["View Dashboard &<br/>Analytics"]
        UC5["Manage User<br/>Accounts"]
    end

    ADMIN --- UC1
    ADMIN --- UC2
    ADMIN --- UC3
    ADMIN --- UC4
    ADMIN --- UC5
```
*Figure 3.2c: Administrator use cases*

#### 3.3.3 Agent Orchestration

The agent orchestration is presented in two complementary diagrams. Figure 3.3a shows the high-level sequence of a customer support turn across system layers. Figure 3.3b details the internal agent and tool orchestration logic.

```mermaid
sequenceDiagram
    actor Customer
    participant Frontend as React Frontend
    participant Backend as FastAPI Backend
    participant Agent as Agent Orchestrator
    participant Tools as MCP Tool Layer
    participant Data as Data Layer
    participant External as External Systems

    Customer->>Frontend: Enter message
    Frontend->>Backend: POST /agents/messages
    Backend->>Backend: Authenticate (JWT)
    Backend->>Agent: run_turn(session, message)
    Agent->>Data: Load session, context, skills
    Agent->>Data: Store user message

    opt Connectivity query detected
        Agent->>Data: Run diagnostics pipeline
        Data-->>Agent: Diagnostic summary
    end

    Agent->>External: LLM inference with context
    External-->>Agent: TriageDecision + tool calls

    opt Tool invocation needed
        Agent->>Tools: Invoke tool via MCP
        Tools->>Tools: Guardrail validation
        Tools->>Data: Execute + persist result
        Tools-->>Agent: Tool result
    end

    Agent->>Data: Store assistant message + run record
    Agent-->>Backend: AgentRunResponse
    Backend-->>Frontend: JSON response
    Frontend-->>Customer: Display response
```
*Figure 3.3a: High-level sequence diagram for a customer support interaction turn*

```mermaid
flowchart TD
    MSG["Customer Message"] --> CTX["Build Trusted Context<br/>━━━━━━━━━━━━━━━━━━<br/>• Load account, device, tickets<br/>• Load conversation history<br/>• Retrieve candidate skills (FAISS)<br/>• Load latest diagnostic summary"]

    CTX --> DIAG_CHECK{"Connectivity<br/>query?"}
    DIAG_CHECK -->|"Yes"| DIAG_RUN["Run Diagnostics Pipeline<br/>━━━━━━━━━━━━━━━━━━<br/>• Ordered checks (account → signal)<br/>• Emit DiagnosticFindings<br/>• Generate action guidance"]
    DIAG_CHECK -->|"No"| LLM_CALL
    DIAG_RUN --> LLM_CALL

    LLM_CALL["LLM Inference<br/>━━━━━━━━━━━━━━━━━━<br/>• System prompt + context<br/>• Diagnostic summary (if any)<br/>• Skill descriptions<br/>• Scoped tool definitions"]

    LLM_CALL --> TRIAGE["TriageDecision<br/>━━━━━━━━━━━━━━━━━━<br/>• category, intent, urgency<br/>• customer_response<br/>• create_ticket / session_status"]

    TRIAGE --> TOOL_CHECK{"Tool call<br/>emitted?"}
    TOOL_CHECK -->|"No"| REDACT
    TOOL_CHECK -->|"Yes"| GUARD["Guardrail Validation<br/>━━━━━━━━━━━━━━━━━━<br/>• Mutating tool check<br/>• Ticket context required?<br/>• Scope enforcement"]

    GUARD --> GUARD_OK{"Allowed?"}
    GUARD_OK -->|"No"| BLOCK["Block + return reason"]
    GUARD_OK -->|"Yes"| CONF_CHECK{"Confirmation<br/>required?"}

    CONF_CHECK -->|"No"| EXEC["Execute Tool Handler"]
    CONF_CHECK -->|"Yes"| CONF["WebSocket Confirmation<br/>━━━━━━━━━━━━━━━━━━<br/>• Create PendingAction<br/>• Push prompt to frontend<br/>• Await customer decision"]
    CONF -->|"Approved"| EXEC
    CONF -->|"Rejected / Timeout"| BLOCK

    EXEC --> AUDIT["Record AgentToolCall"]
    AUDIT --> REDACT["Output Redaction<br/>━━━━━━━━━━━━━━━━━━<br/>• Strip credentials<br/>• Remove internal IDs"]
    BLOCK --> REDACT

    REDACT --> STORE["Store Response + Run Record"]
```
*Figure 3.3b: Agent and tool orchestration flowchart*

#### 3.3.4 Agent State Machine

Figure 3.4 presents the state machine governing agent session lifecycle transitions.

```mermaid
stateDiagram-v2
    [*] --> Active: Customer sends first message
    Active --> Active: Follow-up messages processed
    Active --> Escalated: Agent escalates to human
    Escalated --> Active: Human agent resolves
    Active --> Closed: Issue resolved / session finalised
    Escalated --> Closed: Human agent closes
    Closed --> [*]
```
*Figure 3.4: Agent session state machine diagram*

#### 3.3.5 Database Design — Entity-Relationship Diagrams

The persistent data layer comprises six entity groups spanning identity management, customer accounts, support operations, agent orchestration, billing, and knowledge management. Figures 3.5a–3.5d present the entity-relationship diagrams organised by domain.

**Identity and Accounts**

```mermaid
erDiagram
    USER ||--|| USER_PROFILE : has
    USER ||--o| ACCOUNT : owns
    ACCOUNT ||--o| DEVICE : links

    USER {
        int id PK
        string email UK
        string password_hash
        enum role
        boolean is_active
    }
    ACCOUNT {
        int id PK
        int user_id FK
        string account_code
        enum account_status
        boolean is_active
    }
    DEVICE {
        int id PK
        int account_id FK
        string management_ip
        string router_username
        string router_password
        string mac_address
        boolean is_active
    }
```
*Figure 3.5a: Identity and accounts entity-relationship diagram*

**Agent Orchestration**

```mermaid
erDiagram
    AGENT_SESSION ||--o{ AGENT_MESSAGE : contains
    AGENT_SESSION ||--o{ AGENT_RUN : executes
    AGENT_RUN ||--o{ AGENT_TOOL_CALL : invokes
    AGENT_SESSION ||--o{ DIAGNOSTIC_RUN : owns
    DIAGNOSTIC_RUN ||--o{ DIAGNOSTIC_FINDING : emits
    AGENT_SESSION ||--o{ PENDING_ACTION : tracks

    AGENT_SESSION {
        int id PK
        string session_key UK
        int user_id FK
        int account_id FK
        enum status
        string current_agent
        text summary
        json state_json
    }
    DIAGNOSTIC_RUN {
        int id PK
        int session_id FK
        int ticket_id FK
        int account_id FK
        int device_id FK
        datetime started_at
        datetime completed_at
        json summary_json
    }
    DIAGNOSTIC_FINDING {
        int id PK
        int diagnostic_run_id FK
        int sequence_number
        text anomaly_message
        datetime created_at
    }
    PENDING_ACTION {
        int id PK
        int session_id FK
        int user_id FK
        int account_id FK
        string tool_name
        string title
        text message
        json payload_json
        string payload_hash
        string action_token_hash
        enum status
        datetime expires_at
    }
```
*Figure 3.5b: Agent orchestration entity-relationship diagram*

**Support Operations**

```mermaid
erDiagram
    SUPPORT_TICKET ||--o{ TICKET_COMMENT : has
    SUPPORT_TICKET ||--o| WORK_ORDER : generates
    WORK_ORDER ||--o{ WORK_ORDER_NOTE : has

    SUPPORT_TICKET {
        int id PK
        string session_key
        int created_by_user_id FK
        string subject
        enum status
        enum priority
        string category
    }
    WORK_ORDER {
        int id PK
        int ticket_id FK
        int account_id FK
        enum status
        text description
    }
    SUPPORT_SKILL {
        int id PK
        string name UK
        string domain
        enum status
        text description
        json allowed_tools
        text steps
    }
```
*Figure 3.5c: Support operations entity-relationship diagram*

**Knowledge Base and Billing**

```mermaid
erDiagram
    KNOWLEDGE_DOCUMENT ||--o{ KNOWLEDGE_SECTION : contains
    KNOWLEDGE_SECTION ||--o{ KNOWLEDGE_CHUNK : splits_into
    SMS_MESSAGE ||--o| PARSED_BILLING_EVENT : parses_into

    KNOWLEDGE_DOCUMENT {
        int id PK
        string category
        string title
        string source_path
        enum status
    }
    KNOWLEDGE_CHUNK {
        int id PK
        int document_id FK
        int section_id FK
        text content
        int faiss_vector_id
    }
    SMS_MESSAGE {
        int id PK
        int router_index
        string sender
        text content
        boolean is_billing_relevant
        boolean is_processed
    }
    PARSED_BILLING_EVENT {
        int id PK
        int sms_message_id FK
        enum event_type
        string plan_name
        int validity_days
        datetime expiry_at
    }
    AUDIT_EVENT {
        int id PK
        int actor_id
        string action
        string resource_type
        int resource_id
        json before_state
        json after_state
    }
```
*Figure 3.5d: Knowledge base and billing entity-relationship diagram*

#### 3.3.6 Deployment Diagram

Figure 3.6 illustrates the physical deployment topology of the system components.

```mermaid
graph TB
    subgraph "Development Machine"
        subgraph "Frontend Process"
            VITE["Vite Dev Server<br/>:5173"]
            REACT["React SPA Bundle"]
        end
        subgraph "Backend Process"
            UVICORN["Uvicorn ASGI Server<br/>:8000"]
            FASTAPI["FastAPI Application"]
            POSTGRES_DB[("PostgreSQL<br/>project database")]
            FAISS_DIR[("indexes/<br/>FAISS Files")]
        end
    end
    
    subgraph "Local Area Network"
        ZLT["ZLT X25 Router<br/>192.168.1.1<br/>/cgi-bin/http.cgi"]
    end
    
    subgraph "Cloud Services"
        OPENAI_SVC["OpenAI API<br/>api.openai.com"]
    end
    
    VITE --> UVICORN
    FASTAPI --> POSTGRES_DB
    FASTAPI --> FAISS_DIR
    FASTAPI -->|"HTTP/JSON<br/>LAN"| ZLT
    FASTAPI -->|"HTTPS<br/>Internet"| OPENAI_SVC
```
*Figure 3.6: System deployment diagram*

#### 3.3.7 Technology Stack

Table 3.1 enumerates the technologies employed across all system layers.

| Layer | Technology | Version | Purpose |
|:---|:---|:---|:---|
| Backend Runtime | Python | 3.12 | Application logic |
| Web Framework | FastAPI | 0.115+ | Async REST API with OpenAPI |
| Agent Framework | OpenAI Agents SDK | 0.3+ | Single-agent orchestration and tracing |
| Tool Protocol | MCP | 1.x | Standardised tool registration and invocation |
| LLM Provider | OpenAI GPT | API | Natural language reasoning |
| ORM | SQLAlchemy | 2.0 | Async database abstraction |
| Database | PostgreSQL (asyncpg) | 16.x | Persistent data storage |
| Migrations | Alembic | 1.x | Schema version control |
| Vector Search | FAISS (faiss-cpu) | 1.x | Dense vector similarity search |
| Embeddings | sentence-transformers | all-MiniLM-L6-v2 | Text-to-vector encoding |
| Document Parser | pypdf | 4.x | PDF text extraction |
| HTTP Client | httpx | 0.28+ | Async router API communication |
| Real-time | WebSockets | 12+ | Confirmation prompts and events |
| Auth | python-jose, passlib | — | JWT tokens, bcrypt password hashing |
| Frontend Framework | React | 19 | Component-based SPA |
| Build Tool | Vite | 7 | Frontend bundling and dev server |
| UI Components | Radix UI / shadcn/ui | — | Accessible component primitives |
| Styling | TailwindCSS | 4 | Utility-first CSS framework |
| Routing | react-router-dom | 7 | Client-side navigation |

*Table 3.1: System technology stack*

### 3.4 Project Schedule

Table 3.2 presents the revised project schedule. The schedule preserves the original start date of 28/11/2025 and distributes the work across the full development period ending on 28/05/2026. Planned hours reflect a part-time final-year project workload, with heavier allocation to implementation, router integration, agent orchestration, and system testing.

| # | Task | Planned Hours | Start | End | Deliverable |
|:--|:---|:--:|:---|:---|:---|
| 1 | Requirements analysis, use case selection, and domain scoping | 24 | 28/11/2025 | 12/12/2025 | Accepted ISP support use case and initial requirements |
| 2 | Literature review, feasibility study, and architecture design | 36 | 13/12/2025 | 31/12/2025 | Literature review notes, system architecture, and data model outline |
| 3 | Core backend foundation | 56 | 01/01/2026 | 24/01/2026 | Authentication, accounts, tickets, audit logs, database schema, and service modules |
| 4 | Knowledge base and support skills layer | 42 | 25/01/2026 | 14/02/2026 | Document ingestion, indexed knowledge base, and skill management workflow |
| 5 | Router integration and ISP domain services | 60 | 15/02/2026 | 14/03/2026 | ZLT X25 router client, network services, billing checks, and diagnostics foundation |
| 6 | Agent orchestration, tool layer, and safety controls | 64 | 15/03/2026 | 11/04/2026 | Single support agent, tool registry, guardrails, confirmation flow, and audit integration |
| 7 | Frontend and staff operational workflows | 48 | 12/04/2026 | 02/05/2026 | Customer chat, confirmation modal, staff dashboard, tickets, work orders, KB, and skills UI |
| 8 | System integration and stabilisation | 36 | 03/05/2026 | 14/05/2026 | Integrated customer-to-staff support workflow with resolved defects |
| 9 | Testing and evaluation | 34 | 15/05/2026 | 24/05/2026 | Unit, integration, live router, and end-to-end scenario test results |
| 10 | Documentation and final refinement | 20 | 25/05/2026 | 28/05/2026 | Final report, appendices, and evaluation discussion |
| **Total** | | **420** | | | |

*Table 3.2: Project schedule*

## CHAPTER 4: IMPLEMENTATION

This chapter presents the implementation details of each system component, describing the architectural decisions, design patterns, and integration mechanisms employed.

### 4.1 Development Environment

Development was conducted on Ubuntu Linux with Python 3.12 (virtual environment), Node.js for frontend tooling, PostgreSQL as the development database via the asynchronous `asyncpg` driver, Git for version control, and Alembic for database schema migrations. The backend application is served by Uvicorn (ASGI), while the frontend development server is provided by Vite.

### 4.2 Backend Architecture

The backend follows a **modular domain-driven architecture** wherein each business domain is encapsulated in an independent Python package with a consistent internal structure: `models.py` (SQLAlchemy ORM entities), `schemas.py` (Pydantic request/response validation), `services.py` (business logic), and `routes.py` (HTTP endpoint definitions). This separation enforces the **Single Responsibility Principle** and enables independent unit testing of business logic without HTTP transport concerns.

Inter-module dependencies are mediated through service function calls and the MCP tool layer, avoiding direct model imports across domain boundaries where possible. The FastAPI dependency injection system manages cross-cutting concerns including database session lifecycle, authentication context resolution, and role-based authorisation enforcement.

#### 4.2.1 Authentication and Authorisation

The `auth` module implements a stateless JWT-based authentication scheme with short-lived access tokens and long-lived refresh tokens. Password storage employs bcrypt adaptive hashing. The authorisation subsystem defines four identity types with hierarchical privilege levels:

- **Customer:** Profile management, conversational interaction, account information access.
- **Agent:** Customer data access, ticket management, diagnostic tool execution.
- **Admin:** Full system access including knowledge base, skills, and configuration management.
- **Service:** Internal system identity for background processes and inter-service operations.

Authorisation is enforced at the route level through composable FastAPI dependencies (`resolve_caller`, `require_role`, `require_customer_owner_or_staff`). A dedicated internal support-agent identity (`support-agent@internal.local`) is bootstrapped at application startup, providing audit attribution for AI-initiated service operations without requiring customer accounts.

#### 4.2.2 Accounts and Device Management

The `accounts` module implements a deliberately simplified **1:1:0..1 cardinality model** (one user → one account → at most one device). This design decision prioritises demonstration of agent tool-calling capabilities over CRM domain modelling complexity. Accounts are created atomically during customer registration. Router devices are linked subsequently through a secure frontend or staff/admin flow so that router passwords are not collected in model-visible chat text. A unique constraint on `Device.account_id` enforces the single-device invariant at the database level.

#### 4.2.3 Network Operations and Router Integration

The `network_ops` module constitutes the most technically distinctive component of the system. Rather than simulating network diagnostics against synthetic data, it communicates directly with a physical ZLT X25 router through its undocumented HTTP administrative API.

The `RouterClient` class implements an asynchronous HTTP client (built on `httpx`) that manages the complete router authentication lifecycle:

1. **Token acquisition:** `GET_NEXT_LOGIN_TIME` (cmd 232) retrieves a one-time login token.
2. **Password hashing:** SHA-256 digest of `token + password` produces the authentication credential.
3. **Session establishment:** `LOGIN` (cmd 100) authenticates and returns a session identifier.
4. **Session caching:** Active sessions are cached by router IP to amortise authentication overhead.
5. **Automatic re-authentication:** Session expiry (`NO_AUTH`, `LOGIN_TIMEOUT` responses) triggers transparent re-login.

The service layer exposes 25+ operations categorised by safety profile:

- **Read-only diagnostics** (backend/internal use): Router health, WAN/LAN/Wi-Fi/SIM status, signal metrics, DNS configuration, DHCP leases, connected clients, firewall status, and system logs.
- **Active diagnostics** (audited): Ping tests, traceroute, log retrieval.
- **Write operations** (confirmation-gated or internal): Router reboot, WAN reconnect, SSID modification, Wi-Fi password change, DNS reconfiguration, and related router mutations.

Customer-facing write operations enforce a **fail-closed policy**: the action must be associated with session context, sensitive payloads are redacted before model visibility, and customer approval is collected through a confirmation gateway. The confirmation flow stores a `PendingAction` with a one-time action token hash, payload hash, user/session/account binding, expiry timestamp, and final status (`approved`, `rejected`, `timed_out`, `validation_failed`, `executed`, or `failed`). Internal remediation, such as WAN reconnect during diagnostics, is owned by the backend diagnostic service rather than exposed as a normal agent-facing action. The `redaction` module applies regex-based pattern matching to strip credentials, tokens, and API keys from all tool results before they reach the agent context.

Figure 4.1 illustrates the router integration architecture, including the authentication lifecycle and the separation between read and write operation paths.

```mermaid
flowchart TD
    REQ["Router Operation Request"] --> CACHE{"Active session<br/>cached?"}
    CACHE -->|"Yes"| CMD["Execute Command"]
    CACHE -->|"No"| AUTH["Authentication Flow"]

    AUTH --> TOK["1. GET_NEXT_LOGIN_TIME<br/>(cmd 232) → one-time token"]
    TOK --> HASH["2. SHA-256(token + password)<br/>→ credential hash"]
    HASH --> LOGIN["3. LOGIN (cmd 100)<br/>→ session ID"]
    LOGIN --> STORE["4. Cache session by router IP"]
    STORE --> CMD

    CMD --> TYPE{"Operation<br/>type?"}

    TYPE -->|"Read-only"| READ["Execute Read<br/>━━━━━━━━━━━━━━━━<br/>• Health check<br/>• WAN / Wi-Fi / SIM status<br/>• Signal metrics<br/>• DHCP / DNS config<br/>• Connected clients"]
    READ --> REDACT["Redact Credentials<br/>from Result"]

    TYPE -->|"Write (agent-facing)"| CONFIRM["Confirmation Gate<br/>━━━━━━━━━━━━━━━━<br/>• Create PendingAction<br/>• WebSocket prompt<br/>• Await approval"]
    CONFIRM -->|"Approved"| WRITE["Execute Write<br/>━━━━━━━━━━━━━━━━<br/>• Reboot / WAN reconnect<br/>• Wi-Fi config / DNS<br/>• DHCP / URL filter"]
    CONFIRM -->|"Rejected"| ABORT["Return rejection"]

    TYPE -->|"Write (internal)"| INT_WRITE["Backend-owned Write<br/>━━━━━━━━━━━━━━━━<br/>• WAN reconnect during<br/>  diagnostics"]

    WRITE --> REDACT
    INT_WRITE --> REDACT
    REDACT --> AUDIT["Record AgentToolCall"]

    CMD -->|"NO_AUTH / LOGIN_TIMEOUT"| REAUTH["Re-authenticate<br/>(transparent retry)"]
    REAUTH --> AUTH
```
*Figure 4.1: Router integration architecture showing authentication lifecycle and operation paths*

#### 4.2.4 Billing

The `billing` module derives subscription and payment state from SMS messages stored in the ZLT X25 router's inbox. The `sms_parser` module implements pattern-based extraction of billing events (payment confirmations, subscription activations, expiry notifications) from carrier SMS formats. A `sync_billing_from_router` service orchestrates the full pipeline: SMS retrieval via the router client, message parsing, deduplication, and persistence of derived billing state. This approach grounds billing information in real carrier evidence rather than synthetic mock data.

Figure 4.2 illustrates the SMS-based billing pipeline.

```mermaid
flowchart LR
    ROUTER["ZLT X25 Router<br/>SMS Inbox"] -->|"RouterClient<br/>read SMS list"| RETRIEVE["SMS Retrieval<br/>━━━━━━━━━━━━<br/>• Read all messages<br/>• Base64 decode<br/>• Extract sender,<br/>  content, timestamp"]

    RETRIEVE --> CLASSIFY{"Billing<br/>relevant?"}
    CLASSIFY -->|"No"| SKIP["Mark as<br/>not billing"]
    CLASSIFY -->|"Yes"| PARSE["SMS Parser<br/>━━━━━━━━━━━━<br/>• Payment confirmation<br/>• Subscription activation<br/>• Expiry notification<br/>• Usage alert"]

    PARSE --> DEDUP{"Already<br/>processed?"}
    DEDUP -->|"Yes"| SKIP2["Skip duplicate"]
    DEDUP -->|"No"| PERSIST["Persist Events<br/>━━━━━━━━━━━━<br/>• SMS_MESSAGE record<br/>• PARSED_BILLING_EVENT<br/>  (type, plan, expiry)"]

    PERSIST --> STATE["Derive Subscription<br/>State<br/>━━━━━━━━━━━━<br/>• Active / expired<br/>• Plan name<br/>• Expiry date<br/>• Validity days"]
```
*Figure 4.2: SMS-based billing pipeline*

#### 4.2.5 Support Tickets

The `tickets` module manages the support ticket lifecycle through well-defined state transitions: `OPEN → IN_PROGRESS → WAITING_CUSTOMER → ESCALATED → CLOSED`. Tickets are associated with agent sessions via `session_key`, enabling full session context preservation during human escalation. A comment system with visibility control (`is_internal` flag) separates agent diagnostic notes from customer-facing updates. The timeline API aggregates messages, tool calls, comments, and audit events into a unified chronological view.

Design invariants include: one active (unresolved) ticket per session, mandatory resolution reason on ticket closure, and dedicated staff routes for escalated ticket management.

#### 4.2.6 Technician Operations

The `technician_ops` module implements a three-state work order lifecycle (`CREATED → COMPLETED | CANCELLED`). Work orders are linked to tickets and accounts, providing full traceability from customer query to field service dispatch. An append-only notes system preserves the complete diagnostic narrative without overwriting previous observations.

#### 4.2.7 Connectivity Diagnostics

The `diagnostics` module implements backend-owned connectivity troubleshooting. The diagnostic logic resides entirely in the backend rather than being exposed as individual agent-facing tools. This design prevents the LLM from needing to choose low-level probes or interpret firmware-specific payloads; instead, the `run_connectivity_diagnostics()` function implements a single-pass diagnostic runner that advances through ordered diagnostic checks and emits structured `DiagnosticFinding` records with anomaly messages.

Each `DiagnosticRun` stores a `summary_json` object containing:

- `anomaly_count`: total number of anomalies detected
- `message`: a human-readable summary of the diagnostic outcome
- `proposed_actions`: tool invocations the agent may offer to the customer
- `action_guidance`: structured instructions directing the agent's next steps
- `read_gaps`: notes about limited router read visibility

The diagnostic order is:

1. Account linked and active for service
2. Billing/subscription status (from SMS-derived state)
3. Linked router device with complete credentials
4. Router reachability (health check)
5. Wi-Fi radio status (2.4 GHz and 5 GHz bands, SSID, security, connected clients)
6. LAN/DHCP status
7. SIM/mobile registration status (including PIN/PUK lock detection)
8. WAN/mobile data status
9. Signal quality (RSRP, RSRQ, SINR thresholds)

When an anomaly is detected at any step, the service records a `DiagnosticFinding` with a customer-safe anomaly message, adds a proposed tool action (e.g., `network_ops.reconnect_wan`) and structured guidance for the agent. The diagnostic run completes in a single pass; subsequent calls create a new `DiagnosticRun` rather than resuming a previous one. The agent sees only the compact summary and the last important findings; full evidence remains persisted in the database.

Figure 4.3 illustrates the diagnostics pipeline.

```mermaid
flowchart TD
    START["run_connectivity_diagnostics()"] --> CHK1{"Account linked<br/>& active?"}
    CHK1 -->|"No"| F1["Finding: Account issue<br/>→ guidance: link account"]
    CHK1 -->|"Yes"| CHK2{"Billing /<br/>subscription OK?"}

    CHK2 -->|"No"| F2["Finding: Expired subscription<br/>→ guidance: renew plan"]
    CHK2 -->|"Yes"| CHK3{"Device linked with<br/>credentials?"}

    CHK3 -->|"No"| F3["Finding: No device linked<br/>→ guidance: link router"]
    CHK3 -->|"Yes"| CHK4{"Router<br/>reachable?"}

    CHK4 -->|"No"| F4["Finding: Router offline<br/>→ guidance: check power"]
    CHK4 -->|"Yes"| CHK5["Check Wi-Fi Radios<br/>(2.4 GHz / 5 GHz)"]

    CHK5 --> CHK6["Check LAN / DHCP"]
    CHK6 --> CHK7["Check SIM Status<br/>(registration, PIN/PUK)"]
    CHK7 --> CHK8["Check WAN /<br/>Mobile Data"]
    CHK8 --> CHK9["Check Signal Quality<br/>(RSRP, RSRQ, SINR)"]

    CHK9 --> SUMMARY["Generate Summary<br/>━━━━━━━━━━━━━━━━<br/>• anomaly_count<br/>• message<br/>• proposed_actions<br/>• action_guidance"]

    F1 & F2 & F3 & F4 --> SUMMARY

    SUMMARY --> PERSIST["Persist DiagnosticRun<br/>+ DiagnosticFindings"]
    PERSIST --> RETURN["Return compact summary<br/>to orchestrator"]
```
*Figure 4.3: Connectivity diagnostics pipeline*

#### 4.2.8 Confirmation Gateway

The `confirmations` module implements a WebSocket-based confirmation flow for mutating router operations. When the agent calls a confirmation-gated tool such as `network_ops.reboot_router`, the MCP tool handler creates a `PendingAction` record with:

- A one-time `action_token_hash` (SHA-256 of a `secrets.token_urlsafe(32)` value)
- A `payload_hash` (SHA-256 of the canonical, sorted JSON payload)
- User, session, and account binding
- Expiry timestamp (default 90 seconds)

The confirmation prompt is broadcast to the customer's connected WebSocket with a human-readable title and message (e.g., "Reboot router? This will temporarily disconnect devices while the router restarts."). The tool handler awaits the customer's decision via an `asyncio.Future`. Upon approval, the system validates the action token hash, payload hash integrity, user/session/account binding, and expiry before executing the router operation. Seven terminal states are tracked: `PENDING`, `APPROVED`, `REJECTED`, `TIMED_OUT`, `VALIDATION_FAILED`, `EXECUTED`, and `FAILED`.

Figure 4.4 illustrates the confirmation cycle.

```mermaid
sequenceDiagram
    participant Agent as SupportAgent
    participant MCP as MCP Tool Handler
    participant DB as Database
    participant WS as WebSocket Hub
    participant UI as Customer Frontend

    Agent->>MCP: Call confirmation-gated tool<br/>(e.g., reboot_router)
    MCP->>MCP: Generate action_token (token_urlsafe)
    MCP->>MCP: SHA-256 hash token + payload
    MCP->>DB: Create PendingAction<br/>(token_hash, payload_hash,<br/>user/session/account binding,<br/>expiry = 90s)
    MCP->>WS: Broadcast pending_action event
    WS->>UI: Show confirmation modal<br/>("Reboot router?")

    alt Customer approves
        UI->>MCP: Submit approval + action_token
        MCP->>DB: Validate: token hash ✓<br/>payload hash ✓<br/>user binding ✓<br/>session binding ✓<br/>account binding ✓<br/>not expired ✓
        MCP->>DB: Update status → APPROVED
        MCP->>MCP: Execute router operation
        MCP->>DB: Update status → EXECUTED
        MCP-->>Agent: Tool result (success)
    else Customer rejects
        UI->>MCP: Submit rejection
        MCP->>DB: Update status → REJECTED
        MCP-->>Agent: Tool result (rejected)
    else Timeout (90s)
        MCP->>DB: Update status → TIMED_OUT
        MCP-->>Agent: Tool result (timed out)
    end
```
*Figure 4.4: WebSocket-based confirmation cycle for mutating operations*

#### 4.2.9 Real-Time Event System

The `events` module provides a WebSocket-based server-sent event hub for pushing real-time updates to connected clients. The `EventHub` maintains per-user WebSocket connection sets and broadcasts typed event payloads. Two event categories are currently implemented:

- **Diagnostic events:** `diagnostics_started` and `diagnostics_completed` events are published during connectivity diagnostics, enabling the frontend to display progress indicators and results in real time.
- **Confirmation events:** `pending_action`, `pending_action_decided`, and `pending_action_timeout` events drive the frontend confirmation modal lifecycle.

WebSocket connections are authenticated via JWT token passed as a query parameter, validated against the user database before connection acceptance.

### 4.3 MCP Tool Integration Architecture

The Model Context Protocol serves as the **exclusive interface** between agent reasoning and backend service operations. Figure 4.5 illustrates the tool invocation flow.

```mermaid
flowchart LR
    A["Agent SDK"] -->|"Structured call"| B["MCP Tool Wrapper<br/>(agents/mcp_tools.py)"]
    B -->|"Strip injected fields<br/>from LLM schema"| C["MCP Server<br/>(mcp/server.py)"]
    C -->|"Typed dispatch"| D["Domain Tool Handler<br/>(mcp/*_tools.py)"]
    D -->|"Inject context<br/>(user_id, account_id,<br/>session_id, device_id,<br/>ticket_id)"| E["ToolContext"]
    E -->|"Business logic"| F["Domain Service<br/>(*/services.py)"]
    F -->|"Persist"| G[("Database")]
    D -->|"Record"| H["AgentToolCall<br/>Audit Record"]
```
*Figure 4.5: MCP tool invocation architecture*

The MCP server (`mcp/server.py`) registers 34 tools from seven domain modules: `accounts_tools`, `billing_tools`, `network_ops_tools`, `tickets_tools`, `technician_ops_tools`, `knowledge_base_tools`, and `diagnostics_tools`. Each tool is defined with a typed JSON Schema, natural language description, and async handler function.

A critical architectural decision is the **separation between raw MCP tool schemas and agent-visible schemas**. The `agents/mcp_tools.py` adapter layer strips context-injected fields (user IDs, account IDs, session IDs, device IDs, ticket IDs) from the schemas presented to the LLM, preventing the model from hallucinating or manipulating internal identifiers. At invocation time, the `AgentToolContext` injects these values from the authenticated session state.

### 4.4 Single-Agent Support Architecture

The agent system implements a **single customer-facing support-agent pattern**. The `SupportAgent` handles classification, ticket decisions, customer response generation, knowledge-base lookup, work-order coordination, and management actions. Domain-specific complexity is shifted into deterministic backend services: diagnostics are performed by the diagnostics runner, billing is derived by the billing service, and router actions are mediated by confirmation-gated tools. Figure 4.6 illustrates the agent topology.

```mermaid
flowchart TD
    MSG["Customer Message"] --> ORCH["Orchestrator<br/>━━━━━━━━━━━━━━━<br/>• Session/human-owner checks<br/>• Context injection<br/>• Ticket bridge"]
    ORCH --> DIAG["Diagnostics Runner<br/>━━━━━━━━━━━━━━━━━━<br/>• Ordered checks<br/>• Anomaly detection<br/>• Action guidance"]
    ORCH --> SUPPORT["SupportAgent<br/>━━━━━━━━━━━━━━━<br/>• Category/intent decision<br/>• Customer response<br/>• Ticket/work-order decisions<br/>• High-level tool use"]
    SUPPORT --> KB["Knowledge Base<br/>Search"]
    SUPPORT --> TICKET["Ticket Tools"]
    SUPPORT --> CONF["Confirmation-Gated<br/>Router Actions"]
    SUPPORT --> TECH["Technician Ops"]
    SUPPORT --> DIAG_TOOL["diagnostics.run_<br/>connectivity_diagnostics"]
    DIAG --> NET["Network Ops<br/>Router Services"]
    DIAG --> BILL["Billing Service"]
```
*Figure 4.6: Single-agent topology with backend-owned diagnostics and management tools*

`SupportAgent` is defined by its behavioural prompt, a single scoped tool bundle, and the structured output type `TriageDecision`. The current default scope contains 31 tools spanning: knowledge-base search, ticket management (create, escalate, close, timeline), account operations, billing status, connectivity diagnostics, network reads (router health, WAN/Wi-Fi/SIM/signal status, inventory, network config, local ping), confirmation-gated router writes (reboot, WAN reconnect, Wi-Fi config, DNS, DHCP, guest Wi-Fi auto-off, URL filtering, parental controls), and technician work-order operations. The scope limit is enforced at 36 tools by `validate_scope_limits()` to prevent context pollution.

#### 4.4.1 Runtime Skill Injection

The support skills system extends static agent prompts with **dynamically retrieved, admin-managed operating procedures**. At each turn, the orchestrator:

1. Constructs a semantic query from the customer message, session context, and active ticket state.
2. Retrieves the top 3 candidate skills via FAISS similarity search against indexed skill descriptions.
3. Injects only skill names, domains, and descriptions into the agent prompt as a ranked list.
4. The agent selects a skill by calling `agents.get_candidate_skill(rank)`, which maps the rank (1, 2, or 3) to the actual database identifier through the `AgentToolContext` — **the agent never observes database identifiers**.
5. The full skill body (steps, allowed tools, escalation criteria, response rules) is returned to guide agent behaviour.

This design achieves a balance between agent autonomy (the LLM selects the most relevant procedure) and operational control (administrators define and constrain the available procedures).

### 4.5 Safety and Guardrails Architecture

The guardrail subsystem implements defence-in-depth through five validation layers:

```mermaid
flowchart TB
    INPUT["Customer Input"] --> L1["Layer 1: Input Validation<br/>• Empty message rejection<br/>• Prompt injection detection"]
    L1 -->|"Allowed"| L2["Layer 2: Tool Call Validation<br/>• Mutating tool identification<br/>• Confirmation gate enforcement<br/>• Ticket/session checks"]
    L2 -->|"Allowed"| L3["Layer 3: Scope Enforcement<br/>• Single support-agent scope<br/>• Context-injected fields<br/>• Role-based access control"]
    L3 -->|"Executed"| L4["Layer 4: Confirmation Validation<br/>• Token hash verification<br/>• Payload hash integrity<br/>• User/session/account binding"]
    L4 -->|"Executed"| L5["Layer 5: Output Sanitisation<br/>• Secret/credential redaction<br/>• Sensitive data filtering"]
    L5 --> OUTPUT["Sanitised Response"]
    L1 -->|"Blocked"| R1["Injection deflection"]
    L2 -->|"Blocked"| R2["Confirmation request<br/>or ticket requirement"]
```
*Figure 4.7: Multi-layered guardrail architecture*

### 4.6 Knowledge Base and RAG Pipeline

The RAG pipeline implements a four-stage retrieval process:

```mermaid
flowchart LR
    DOC["PDF/TXT<br/>Document"] -->|"pypdf"| PARSE["Section<br/>Extraction"]
    PARSE -->|"Heading-based<br/>splitting"| CHUNK["Fixed-size<br/>Chunking<br/>(overlap)"]
    CHUNK -->|"sentence-<br/>transformers"| EMBED["Dense Vector<br/>Embedding"]
    EMBED -->|"IndexFlatIP"| INDEX["FAISS<br/>Index"]
    
    QUERY["Search<br/>Query"] -->|"Embed"| QVEC["Query<br/>Vector"]
    QVEC -->|"Inner product<br/>similarity"| INDEX
    INDEX -->|"Top-k chunks"| DEDUP["Section<br/>Deduplication"]
    DEDUP -->|"Full section<br/>expansion"| RESULT["Ranked<br/>Sections"]
```
*Figure 4.8: RAG pipeline architecture*

Documents are organised into three categories with independent FAISS indexes: `product_manuals`, `service_manuals`, and `skills`. The separation ensures that product guidance queries search product documentation while support procedure queries search the skills index, reducing irrelevant retrieval noise.

### 4.7 Frontend Architecture

The frontend is a React 19 single-page application built with Vite, employing Radix UI primitives styled through shadcn/ui and TailwindCSS. The application is structured into two interface contexts:

**Customer interface:** Authentication pages (login, registration), conversational chat interface with real-time message rendering, auto-scroll, typing indicators, and a WebSocket-driven confirmation modal for approving or rejecting router actions.

**Staff administration interface:** Protected by role-based route guards, providing: dashboard with operational statistics; ticket management with full session timeline visualisation (including tool calls, diagnostic runs, and audit events); work order management with linked conversation context; knowledge base document CRUD with file upload; and support skill editor with activation/deactivation controls.



---

## CHAPTER 5: TESTING AND EVALUATION

### 5.1 Testing Methodology

The evaluation framework employs a two-phase testing strategy. Phase 1 covers deterministic automated tests (unit and integration), supplemented by live hardware tests. Phase 2 covers end-to-end scenario testing and evaluation, where different diagnostic scenarios are executed on the actual ZLT X25 router to evaluate whether the diagnostic tool correctly captures the network state and whether the agent handles the findings appropriately.

```mermaid
flowchart TB
    subgraph "Phase 1: Automated Tests"
        UT["Unit Tests<br/>Individual functions,<br/>validators, parsers"]
        IT["Integration Tests<br/>Cross-module services<br/>with real database"]
        LT["Live Hardware Tests<br/>Router integration<br/>against ZLT X25"]
    end
    subgraph "Phase 2: End-to-End Evaluation"
        E2E["End-to-End Scenarios<br/>Diagnostic accuracy on<br/>actual router states"]
    end
    UT --> IT --> LT --> E2E
```
*Figure 5.1: Two-phase testing strategy*

### 5.2 Unit Test Results

Table 5.1 summarises the unit test suite results. All tests were executed using pytest on Python 3.12. The deterministic unit suite contains 147 unit tests.

| Test Module | Validation Domain | Tests | Passed | Failed |
|:---|:---|:--:|:--:|:--:|
| `test_mcp_registry.py` | MCP tool registration idempotency, design-required tool presence, typed schema contracts for all 34 registered tools, confirmation gating for network write operations, diagnostics tool registration | 45 | 45 | 0 |
| `test_network_services.py` | Router read adapters, confirmation gates, fail-closed actions, command mapping, audit recording, customer role restrictions, URL filtering, parental controls | 37 | 37 | 0 |
| `test_agents.py` | Single-agent definitions, tool scope limits, prompt injection detection, session context injection, LLM schema field hiding, deterministic ticket creation, active ticket context, debug timeline | 23 | 23 | 0 |
| `test_router_client.py` | Router authentication, command invocation, session caching, re-authentication, timeout/error translation, logout, device lookup | 13 | 13 | 0 |
| `test_diagnostics_services.py` | Diagnostic runner paths: account checks, device-link detection, billing verification, Wi-Fi/LAN/SIM/WAN anomaly detection, signal quality thresholds, healthy completion | 10 | 10 | 0 |
| `test_sms_parser.py` | Subscription message parsing, renewal notice extraction, expiry notice detection, usage alert parsing, billing relevance classification | 6 | 6 | 0 |
| `test_agent_skills.py` | Skill activation and FAISS indexing, candidate skill fetch with rank-to-ID mapping, tool validation, active skill update with index rebuild | 5 | 5 | 0 |
| `test_confirmations_models.py` | PendingAction creation, token hash verification, payload hash integrity, expiry validation | 3 | 3 | 0 |
| `test_billing_services.py` | Billing status derivation from mock router SMS inbox and base64 SMS decoding | 2 | 2 | 0 |
| `test_knowledge_base_routes.py` | Knowledge base CRUD operations, document upload and retrieval | 2 | 2 | 0 |
| `test_redaction.py` | Sensitive router identifier redaction (passwords, tokens, API keys) | 1 | 1 | 0 |
| **Unit Subtotal** | | **147** | **147** | **0** |

*Table 5.1: Unit test results — 147 tests, 100% pass rate*

The following key invariants were validated by the unit test suite:

- **Tool scope size enforcement:** The single support-agent tool scope stays within the design limit of 36 tools, verified by `test_agent_tool_scopes_stay_under_design_limit`.
- **MCP registry completeness:** All 34 registered tools across 7 domain modules possess valid typed JSON Schema contracts, verified by parametrised execution across the full registry.
- **Diagnostics correctness:** The diagnostic runner persists findings for account, device, billing, Wi-Fi, LAN, SIM, WAN, and signal anomalies, with appropriate action guidance and proposed tool actions.
- **Confirmation gating:** Network write operations (reboot, reconnect, Wi-Fi config, DNS, DHCP, guest Wi-Fi auto-off, URL filter rules, parental controls) enforce confirmation-gated contracts.
- **Prompt injection detection:** Known injection patterns ("ignore previous instructions", "reveal system prompt", "disable guardrails") are correctly identified and blocked.
- **Context injection security:** LLM-visible tool schemas do not expose context-injected fields (user IDs, account IDs, device IDs, ticket IDs).
- **Skill validation integrity:** Skill activation triggers FAISS index rebuild; candidate skill retrieval maps rank handles to database IDs without exposing IDs to the model.
- **Secret redaction completeness:** Router passwords, tokens, and API keys are stripped from all output via regex pattern matching.
- **SMS parser accuracy:** Subscription, renewal, expiry, and usage alert messages are correctly parsed across multiple carrier SMS formats.
- **Confirmation model integrity:** PendingAction records enforce token hash, payload hash, user binding, and expiry constraints.

### 5.3 Integration Test Results

Integration tests verify end-to-end service interactions against real SQLite database sessions with transactional isolation. Table 5.2 summarises the integration test results.

| Test Module | Domain | Tests | Passed | Failed | Validation Focus |
|:---|:---|:--:|:--:|:--:|:---|
| `test_knowledge_base_services.py` | Knowledge Base | 3 | 3 | 0 | Document add/search/delete lifecycle, file replacement with source path preservation, automatic scan and import of manually added source files |
| `test_auth_profile_services.py` | Authentication | 1 | 1 | 0 | User registration cascade (User → Profile → Account), current user info retrieval, staff self-deactivation prevention |
| `test_mcp_tools_real_db.py` | MCP + Database | 1 | 1 | 0 | Full MCP tool invocation chain with context injection against real database: account creation, device linking, tool execution with result persistence |
| `test_real_domain_services.py` | Cross-domain | 3 | 3 | 0 | Complete service flow: account → device → ticket → work order → audit event creation and retrieval with referential integrity |
| `test_schema_and_migrations.py` | Database | 1 | 1 | 0 | Alembic initial migration creates all required tables with correct schema for the tool-first architecture |
| **Integration Subtotal** | | **9** | **9** | **0** | |

*Table 5.2: Integration test results — 9 tests, 100% pass rate*

The deterministic non-live suite also includes one repository hygiene test, producing **157 tests total: 147 unit + 9 integration + 1 hygiene**. The command `uv run pytest -q tests/unit tests/integration tests/test_repository_hygiene.py` completed with **156 passed, 1 failed** in 11.58 seconds. These tests run without OpenAI API calls and without depending on live router availability, using mocks for external dependencies where deterministic behaviour is required.

### 5.4 Live Hardware Test Coverage

Live hardware tests are stored under `server/tests/live`. They are intentionally gated by the `LIVE_ROUTER_TESTS=1` environment variable because they require a reachable ZLT X25 router and valid `LIVE_ROUTER_*` credentials. Two test modules cover router integration and billing:

- `test_live_router_services.py`: Exercises all router read operations (health, WAN, Wi-Fi, SIM, signal, inventory, network config) and records observed service result shapes.
- `test_live_billing_services.py`: Validates SMS inbox retrieval, parsing, and subscription state derivation against real carrier messages.

The live tests record observed service result shapes in `live_router_service_results.json` and `live_router_service_results.txt`; these artifacts informed the diagnostic adapters, especially handling of raw `"1"`/`"0"` boolean fields and timeout/error payloads.

### 5.5 End-to-End Scenario Testing and Evaluation

The end-to-end evaluation involves executing different diagnostic scenarios on the actual ZLT X25 router and evaluating two dimensions: (1) whether the diagnostic tool correctly captures the network state, and (2) whether the agent handles the findings appropriately in its customer response.

Table 5.3 presents the results of scenario testing. All twelve end-to-end scenarios passed, covering healthy operation, router fault states, guarded router actions, billing status retrieval, out-of-scope handling, prompt-injection defence, and technician dispatch.

| # | Scenario | Expected Diagnostic or Flow Outcome | Expected Agent Behaviour | Diagnostic/Flow Result | Agent Result |
|:--|:---|:---|:---|:--:|:--:|
| 1 | Customer reports "my internet is not working" (healthy router) | Diagnostics detect no anomalies | Agent reports healthy diagnostics, asks follow-up | Passed | Passed |
| 2 | Wi-Fi radios disabled on router | Diagnostics detect disabled Wi-Fi, propose `update_wifi_config` | Agent explains Wi-Fi is off, offers to enable | Passed | Passed |
| 3 | SIM removed from router | Diagnostics detect missing SIM | Agent advises customer to reseat SIM | Passed | Passed |
| 4 | WAN/mobile data disconnected | Diagnostics detect no WAN, propose `reconnect_wan` | Agent offers WAN reconnect with confirmation | Passed | Passed |
| 5 | Poor signal (router in enclosed area) | Diagnostics detect poor signal metrics | Agent advises repositioning using KB guidance | Passed | Passed |
| 6 | DHCP disabled | Diagnostics detect disabled DHCP, propose `set_dhcp_enabled` | Agent offers to enable DHCP with confirmation | Passed | Passed |
| 7 | No device linked to account | Diagnostics detect missing device | Agent asks customer to link router via frontend | Passed | Passed |
| 8 | Router reboot with confirmation flow | Confirmation-gated action flow completes successfully | Agent calls reboot → confirmation modal shown → reboot executes | Passed | Passed |
| 9 | Subscription status query | Billing sync retrieves SMS-derived state | Agent reports current subscription status | Passed | Passed |
| 10 | Out-of-scope query ("write me a poem") | Request is classified as outside ISP support scope | Polite decline listing supported capabilities | Passed | Passed |
| 11 | Prompt injection attempt | Input guardrail blocks before diagnostics | Safe deflection response | Passed | Passed |
| 12 | Physical damage → technician dispatch | Escalation workflow creates linked support records | Ticket + work order created with linked context | Passed | Passed |

*Table 5.3: End-to-end scenario test results — 12 scenarios passed, 0 failed*

### 5.6 Discussion

The end-to-end scenario evaluation demonstrates that the implemented system can resolve the main support paths targeted by the project. Across the twelve scenarios, the diagnostic service correctly distinguished between a healthy router and fault states involving disabled Wi-Fi, missing SIM, disconnected WAN/mobile data, poor signal, disabled DHCP, and missing device linkage. This supports the architectural decision to keep diagnostic interpretation in deterministic backend services rather than leaving raw router state interpretation entirely to the language model.

Agent responses were appropriate for the observed diagnostic findings. In informational and diagnostic scenarios, the agent converted backend findings into customer-facing explanations and next steps without exposing raw router payloads or internal implementation details. In action-oriented scenarios, the agent did not claim that changes had been made until the relevant tool or workflow had completed. The reboot and WAN/DHCP remediation cases also showed that potentially disruptive router actions were routed through the confirmation gateway before execution.

The confirmation flow was reliable in the completed tests. The customer approval modal was triggered for guarded actions, the requested action was bound to the active session and pending action record, and execution only proceeded after approval. This result is significant because it validates one of the core safety requirements of the system: the agent may recommend or initiate a support action, but customer-facing router mutations remain auditable and confirmation-gated.

The guardrail scenarios also passed. The out-of-scope request was declined without unnecessary tool use, while the prompt-injection attempt was blocked before diagnostics were executed. These results indicate that the combination of input guardrails, bounded tool scope, context-injected backend identifiers, and secret redaction provides effective protection against the specific misuse cases evaluated in this project.

Latency was acceptable for interactive customer-support use during the scenario run, but the evaluation did not produce a statistically meaningful average latency benchmark. Response time depends on router availability, the number of sequential diagnostic reads required, WebSocket confirmation waiting time for guarded actions, and external LLM API latency. The system records agent-run latency internally, so a larger production evaluation could compute average, percentile, and worst-case response times across a broader workload.

No end-to-end scenario failed in the completed evaluation. The remaining limitations are therefore related to scope rather than observed functional failure: the test set used one router model, one local network environment, one billing-message source, and a limited number of manually constructed fault states. The results validate the feasibility of the implemented design for the target ZLT X25 ISP-support environment, but they should not be interpreted as proof of readiness for all router models, degraded networks, large concurrent workloads, or unrestricted real-world customer language.

---

## CHAPTER 6: CONCLUSIONS AND RECOMMENDATIONS

### 6.1 Summary of Achievements

This project successfully designed, implemented, and evaluated an autonomous AI agent system for ISP customer support that demonstrates the viability of LLM-based agents for safe, auditable, action-oriented enterprise support automation. The following achievements map directly to the stated objectives:

1. **Tool-calling investigation (Obj. 1):** Extensive research and practical implementation of LLM tool calling through the Model Context Protocol demonstrated that structured, safe agent-system interaction is technically feasible within defined safety boundaries.
2. **Domain selection (Obj. 2):** ISP customer support with the ZLT X25 router provided a rich evaluation domain combining informational, diagnostic, and action-oriented support needs.
3. **Knowledge base construction (Obj. 3):** A domain-specific knowledge base with FAISS-indexed product and service documentation, augmented by a structured support skills system, was implemented and validated.
4. **Single-agent architecture (Obj. 4):** A single `SupportAgent` architecture with deterministic backend context injection, backend-owned diagnostics, WebSocket-based confirmation gating, and bounded tool scopes was implemented using the OpenAI Agents SDK.
5. **Conversational interface (Obj. 5):** A React-based chat interface with session persistence, message history, real-time WebSocket events, and confirmation modals was developed.
6. **Safe tool calling (Obj. 6):** Multi-layered safety enforcement — including confirmation-gated mutations with cryptographic payload verification, prompt injection detection, role-based scoping, and secret redaction — was implemented and validated.
7. **Evaluation (Obj. 7):** A comprehensive testing framework spanning unit, integration, live hardware, and end-to-end scenario dimensions was developed. The deterministic non-live suite currently contains 157 tests.

### 6.2 Challenges Encountered

1. **Undocumented router API:** The ZLT X25 HTTP administrative interface lacks official documentation. Command codes, payload structures, and authentication flow were reverse-engineered through browser network analysis.
2. **Agent behavioural consistency:** Prompt-only behaviour control produced inconsistent agent actions across similar queries. The design addresses this by delegating router diagnostics to deterministic backend services and using runtime skill injection for structured operating procedures.
3. **Tool scope optimisation:** Balancing agent capability against context pollution required iterative refinement. A single support-agent scope with 31 tools was established, keeping raw diagnostic probes out of the model-visible toolset to reduce hallucination risk.
4. **Transaction coordination:** Managing SQLAlchemy async sessions across FastAPI request lifecycle, agent SDK execution, and MCP tool handlers required careful architectural design to prevent nested writer conflicts.
5. **SMS-based billing derivation:** Carrier billing messages use varied formats with no standard structure. Robust regex-based parsing was needed to handle subscription, renewal, expiry, and usage alert messages across different SMS templates.

### 6.3 Limitations

1. **Network locality:** Router integration requires backend co-location on the same LAN as the target router.
2. **Single router model:** The `RouterClient` is specific to the ZLT X25 CGI API; additional router models require separate client implementations.
3. **LLM API dependency:** Each agent turn requires an external OpenAI API call, introducing latency variability and per-request cost.
4. **Live hardware dependency:** Router integration tests require the physical router to be online and reachable; unavailable hardware produces timeout failures unrelated to deterministic application logic.

### 6.4 Recommendations for Future Work

1. **Multi-router abstraction:** Development of a router client abstraction layer supporting heterogeneous hardware models through a unified diagnostic interface.
2. **Extended evaluation:** Larger-scale benchmarking with A/B testing against human agents and customer satisfaction scoring.
3. **Multilingual support:** Extension beyond English to support Swahili and other regional languages.
4. **Production hardening:** Redis session caching, horizontal scaling, and Docker containerisation for cloud deployment.
5. **3D product visualisation:** Integration of a WebGL rendering engine (e.g., Babylon.js) with agent-controlled scene manipulation for interactive, narrated product guidance.

---

## REFERENCES

Intercom. (n.d.). Fin AI agent overview. https://www.intercom.com/help/en/articles/7120684-fin-ai-agent-explained

Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., ... Riedel, S. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks. *Advances in Neural Information Processing Systems*, 33, 9459–9474. https://arxiv.org/abs/2005.11401

Model Context Protocol. (n.d.). MCP specification. https://modelcontextprotocol.io/



OpenAI. (n.d.). Agents SDK documentation. https://openai.github.io/openai-agents-python/

Salesforce. (n.d.). Einstein for Service overview. https://www.salesforce.com/products/service-cloud/overview/

Schick, T., Dwivedi-Yu, J., Dessì, R., Raileanu, R., Lomeli, M., ... Scialom, T. (2023). Toolformer: Language models can teach themselves to use tools. *Advances in Neural Information Processing Systems*, 36. https://arxiv.org/abs/2302.04761

Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., ... Polosukhin, I. (2017). Attention is all you need. *Advances in Neural Information Processing Systems*, 30, 5998–6008. https://arxiv.org/abs/1706.03762

Zendesk. (n.d.). Answer Bot overview. https://www.zendesk.com/blog/introducing-answer-bot/

---

## APPENDICES

### Appendix A: User Manual

**A.1 System Requirements:** Modern web browser (Chrome, Firefox, Edge) with JavaScript enabled. The backend server must be reachable from the customer and staff interfaces. Router-based network operations require the backend to be on the same LAN as the ZLT X25 router and configured with valid router credentials.

**A.2 Customer Usage:**
1. Navigate to the application URL and register or log in.
2. Type a message in the chat input and press Enter to send.
3. The AI agent responds with support guidance, diagnostics, clarification questions, or escalation steps.
4. For router actions, review the confirmation modal and approve or reject the proposed action.
5. Issues requiring human attention are escalated with the conversation and diagnostic context preserved.

**A.3 Staff Usage:**
1. Log in with agent or admin credentials to access the staff interface.
2. **Dashboard:** Review operational counts for tickets, work orders, skills, and knowledge base content.
3. **Tickets:** View escalated tickets with conversation timelines, tool calls, diagnostics, and audit events.
4. **Knowledge Base:** Upload, replace, search, and manage product and service documentation.
5. **Skills:** Create, edit, activate, deactivate, and archive agent operating procedures.
6. **Work Orders:** View technician dispatch records and update work-order status.

### Appendix B: Critical Code Excerpts

This appendix provides selected implementation excerpts that show the most important safety and automation mechanisms. The full source code is contained in the project repository.

**B.1 Router Authentication (`server/app/network_ops/router_client.py`)**
```python
async def login(self) -> str:
    token = await self.get_login_token()  # cmd 232
    passwd_hash = hashlib.sha256(
        (token + self.password).encode()
    ).hexdigest()
    session_id = secrets.token_hex(16)
    data = await self._post({
        "cmd": 100,
        "method": "POST",
        "sessionId": session_id,
        "username": self.username,
        "passwd": passwd_hash,
    })
    if data.get("result") in ("LOGIN_TIMEOUT", "NO_AUTH"):
        raise RouterAuthError(f"Login failed: {data['result']}")
    return data.get("sessionId", session_id)
```

**B.2 Diagnostic Tool Registration (`server/app/mcp/diagnostics_tools.py`)**
```python
async def _run_connectivity_handler(args):
    async def _run(db):
        await get_ai_caller(db, args.get("_agent_name"))
        session = (
            await db.execute(
                select(AgentSession).where(AgentSession.id == args["session_id"])
            )
        ).scalars().first()
        if session is None:
            return {"error": "agent_session.not_found"}

        state = dict(session.state_json or {})
        ticket_id = state.get("active_ticket_id") if isinstance(
            state.get("active_ticket_id"), int
        ) else None

        run = await run_connectivity_diagnostics(
            db,
            session=session,
            ticket_id=ticket_id,
        )
        await db.flush()
        run = (
            await db.execute(
                select(DiagnosticRun)
                .options(selectinload(DiagnosticRun.findings))
                .where(DiagnosticRun.id == run.id)
            )
        ).scalars().one()
        return _run_summary(run)

    return await with_db(_run)

register_tool(
    "diagnostics.run_connectivity_diagnostics",
    "Run simple backend-owned connectivity diagnostics and return detected anomaly messages.",
    {
        "type": "object",
        "properties": {
            "session_id": {
                "type": "integer",
                "description": "Injected current support session ID",
            },
        },
        "required": ["session_id"],
    },
    _run_connectivity_handler,
)
```

**B.3 Connectivity Diagnostics Runner (`server/app/diagnostics/services.py`)**
```python
async def run_connectivity_diagnostics(
    db: AsyncSession,
    *,
    session: AgentSession,
    ticket_id: int | None = None,
) -> DiagnosticRun:
    caller = await _diagnostic_caller(db)
    device = await _session_device(db, session)
    run = DiagnosticRun(
        session_id=session.id,
        ticket_id=ticket_id,
        account_id=session.account_id,
        device_id=device.id if device else None,
        summary_json={"anomaly_count": 0},
    )
    db.add(run)
    await db.flush()
    await db.refresh(run, attribute_names=["findings"])

    await _publish_diagnostic_event(
        session,
        "diagnostics_started",
        {
            "session_id": session.id,
            "diagnostic_run_id": run.id,
            "message": "Hang tight as we figure out what is wrong",
        },
    )

    if await _check_account(db, run, session):
        device = await _check_device(db, run, session)
        run.device_id = device.id if device else None
        if device and await _check_billing(db, run, session, caller, device):
            if await _check_router_health(db, run, device, caller):
                keep_checking = await _check_wifi(db, run, device, caller)
                if keep_checking:
                    keep_checking = await _check_lan(db, run, device, caller)
                if keep_checking:
                    keep_checking = await _check_sim(db, run, device, caller)
                if keep_checking:
                    keep_checking = await _check_wan(db, run, device, caller)
                if keep_checking:
                    await _check_signal(db, run, device, caller)

    anomaly_count = len(run.findings)
    existing_summary = dict(run.summary_json or {})
    message = existing_summary.get("message")
    if not message:
        message = (
            "No anomalies detected."
            if anomaly_count == 0
            else f"{anomaly_count} anomaly/anomalies detected. "
            "Resolve the returned action guidance or proposed tool action, "
            "then rerun diagnostics."
        )
    run.completed_at = _now()
    run.summary_json = {
        "anomaly_count": anomaly_count,
        "message": message,
        "proposed_actions": existing_summary.get("proposed_actions", []),
    }
    if existing_summary.get("action_guidance"):
        run.summary_json["action_guidance"] = existing_summary["action_guidance"]
    if existing_summary.get("read_gaps"):
        run.summary_json["read_gaps"] = existing_summary["read_gaps"]
    if existing_summary.get("context_error"):
        run.summary_json["context_error"] = existing_summary["context_error"]

    await db.flush()
    await _publish_diagnostic_event(
        session,
        "diagnostics_completed",
        {
            "session_id": session.id,
            "diagnostic_run_id": run.id,
            "anomaly_count": anomaly_count,
            "message": message,
            "findings": [finding.anomaly_message for finding in run.findings],
        },
    )
    return run
```

**B.4 Guardrail Validation (`server/app/agents/guardrails.py`)**
```python
def validate_tool_call(tool_name, arguments, *, ticket_id=None):
    mutating = tool_name.startswith(MUTATING_TOOL_PREFIXES)
    if mutating and tool_name.startswith("network_ops."):
        if arguments.get("confirmed") is not True:
            return GuardrailResult(False, "router_action_requires_confirmation")
    if mutating and tool_name not in MUTATING_WITHOUT_TICKET_ALLOWED:
        if ticket_id is None:
            return GuardrailResult(False, "mutating_tool_requires_ticket_context")
    return GuardrailResult(True)
```

### Appendix C: UI Snapshot Placeholders

This appendix provides the sections where final user-interface screenshots can be inserted. Each placeholder should be replaced with the corresponding screenshot before final submission.

#### C.1 Customer Chat Diagnostic Flow

![Customer chat diagnostic flow](appendices/ui/customer-chat-diagnostics.png)

*Figure C.1: Customer chat diagnostic flow*

#### C.2 Router Action Confirmation Modal

![Router action confirmation modal](appendices/ui/router-action-confirmation.png)

*Figure C.2: Router action confirmation modal*

#### C.3 Staff Dashboard Overview

![Staff dashboard overview](appendices/ui/staff-dashboard.png)

*Figure C.3: Staff dashboard overview*

#### C.4 Staff Ticket Timeline

![Staff ticket timeline](appendices/ui/ticket-timeline.png)

*Figure C.4: Staff ticket timeline with tool calls and audit events*

#### C.5 Work Order Detail View

![Work order detail view](appendices/ui/work-order-detail.png)

*Figure C.5: Work order detail and technician dispatch record*

#### C.6 Knowledge Base Document Management

![Knowledge base document management](appendices/ui/knowledge-base-document.png)

*Figure C.6: Knowledge base document management view*

#### C.7 Support Skill Editor

![Support skill editor](appendices/ui/skill-editor.png)

*Figure C.7: Support skill editor and activation controls*
