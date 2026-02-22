<p align="center">
  <img src="DevPersona.png" alt="DevPersona Logo" width="200"/>
</p>

<h1 align="center">🚀 Copilot DevPersona</h1>

<p align="center">
  <strong>Transform GitHub Copilot into a full software development team</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-usage">Usage</a> •
  <a href="#-agents">Agents</a> •
  <a href="#-examples">Examples</a> •
  <a href="#-contributing">Contributing</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/GitHub%20Copilot-Agent%20Mode-blue?style=for-the-badge&logo=github" alt="GitHub Copilot"/>
</p>

---

## 🎯 What is DevPersona?

**DevPersona** is a collection of specialized GitHub Copilot agents that simulate a complete software development team. Each agent has a distinct role—from Product Manager to Software Engineer—and they work together to transform feature requests into fully implemented, reviewed, and production-ready code.

> **Think of it as having an entire engineering team in your VS Code!**

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎭 **6 Specialized Agents** | Each persona handles a specific part of the development lifecycle |
| 🔄 **Automated Workflow** | Feature Builder orchestrates the entire process from idea to implementation |
| 📝 **Documentation First** | Automatically generates PRDs and technical specs |
| 🔍 **Built-in Reviews** | Implementation and tech spec reviewers catch issues early |
| 🧩 **Modular Design** | Use individual agents or the full workflow |
| ⚙️ **Customizable** | Easily adapt agents to your team's needs |

---

## 📦 Installation

### Prerequisites

- [VS Code](https://code.visualstudio.com/) (version 1.96 or higher)
- [GitHub Copilot Extension](https://marketplace.visualstudio.com/items?itemName=GitHub.copilot)
- GitHub Copilot subscription with Agent Mode enabled

### Setup

1. **Clone or copy the agents folder** to your repository:

```bash
# Clone this repository
git clone https://github.com/kasuken/copilot-devpersona.git

# Copy the agents to your project
cp -r copilot-devpersona/.github/agents your-project/.github/
```

2. **Or add as a Git submodule** (recommended for updates):

```bash
git submodule add https://github.com/kasuken/copilot-devpersona.git .devpersona
cp -r .devpersona/.github/agents .github/
```

3. **Reload VS Code** to activate the agents

---

## 🚀 Usage

### Quick Start with Feature Builder

The **Feature Builder** is the main orchestrator that coordinates all agents. Simply describe your feature and watch the magic happen!

1. Open GitHub Copilot Chat in VS Code (`Ctrl+Shift+I` / `Cmd+Shift+I`)
2. Select **"Feature Builder"** from the agent dropdown (or type `@feature-builder`)
3. Describe your feature request

### Example: Building a User Authentication Feature

```
@feature-builder

Build a user authentication system with the following requirements:
- Email/password login
- OAuth support for Google and GitHub
- Password reset functionality
- Remember me option
- Session management with JWT tokens
```

**What happens next:**

1. 📋 **Product Manager** creates a detailed PRD with user stories and acceptance criteria
2. 🏗️ **Architect** designs the technical specification and implementation plan
3. 👨‍💻 **Software Engineer** implements the feature step by step
4. 🔍 **Implementation Reviewer** audits the code against the spec
5. 🔧 **Problem Solver** addresses any identified gaps
6. 📊 **Tech Spec Reviewer** validates scalability and edge cases

---

## 🤖 Agents

### 🎯 Feature Builder (Orchestrator)

The conductor of your development orchestra. It coordinates all other agents to take a feature from concept to completion.

**Invocation:** `@feature-builder`

---

### 📋 Product Manager

Transforms user requirements into comprehensive Product Requirement Documents (PRDs).

**Responsibilities:**
- Create detailed PRDs with user stories
- Define acceptance criteria
- Ask clarifying questions when needed

**Output:** `docs/<feature-name>-prd.md`

---

### 🏗️ Architect

Translates PRDs into technical designs and implementation guides.

**Responsibilities:**
- Review PRDs and extract requirements
- Create step-by-step implementation plans
- Identify integration points and dependencies
- Document architectural decisions

**Output:** `docs/<feature-name>-techspec.md`

---

### 👨‍💻 Software Engineer

Implements features from technical specifications.

**Responsibilities:**
- Follow tech specs step by step
- Write production-ready code
- Create unit tests
- Follow project conventions

**Output:** Source code, tests, and supporting artifacts

---

### 🔍 Implementation Reviewer

Audits implementations against specifications.

**Responsibilities:**
- Compare spec vs. implementation
- Identify gaps, risks, or deviations
- Provide a compliance matrix
- Suggest fixes (without implementing)

**Output:** Markdown audit report with findings

---

### 🔧 Problem Solver

Analyzes issues and proposes fixes.

**Responsibilities:**
- Explore and analyze the codebase
- Identify bugs or inconsistencies
- Propose actionable fixes
- Explain reasoning for changes

**Output:** Problem analysis with proposed solutions

---

### 📊 Tech Spec Reviewer

Critiques technical designs for scalability and edge cases.

**Focus Areas:**
- Scalability & Performance
- Concurrency & Consistency
- Edge Cases & Race Conditions
- Resilience & Fault Tolerance

**Output:** Comprehensive spec critique report

---

## 📚 Examples

### Example 1: Simple Feature Request

```
@feature-builder

Add a dark mode toggle to the settings page that:
- Persists user preference in localStorage
- Syncs across browser tabs
- Respects system preferences by default
```

### Example 2: API Development

```
@feature-builder

Create a RESTful API for managing blog posts:
- CRUD operations for posts
- Pagination and filtering
- Author authentication
- Rate limiting
- OpenAPI documentation
```

### Example 3: Bug Investigation

```
@problem-solver

Users report that the shopping cart sometimes shows items from 
a previous session after logging out and back in. Investigate 
the cart persistence logic and propose a fix.
```

### Example 4: Architecture Review

```
@tech-spec-reviewer

Review the attached microservices architecture for our 
e-commerce platform. Focus on:
- Service communication patterns
- Data consistency across services
- Failure handling and circuit breakers
```

---

## 🗂️ Project Structure

```
.github/
└── agents/
    ├── feature-builder.agent.md      # Main orchestrator
    ├── product-manager.chatmode.md   # PRD creation
    ├── architect.chatmode.md         # Technical design
    ├── engineer.chatmode.md          # Implementation
    ├── implementation-reviewer.chatmode.md
    ├── problem-solver.chatmode.md
    └── tech-spec-reviewer.chatmode.md
```

---

## 🛠️ Customization

### Modifying Agent Behavior

Each agent is defined in a Markdown file with YAML frontmatter. You can customize:

- **`name`**: Display name in VS Code
- **`description`**: Agent description
- **`tools`**: Available tools/capabilities
- **`model`**: Preferred AI model

### Example: Customizing the Product Manager

```yaml
---
name: Product Manager
description: 'Your custom description'
tools: ['search', 'edit', 'web/fetch']
model: Claude Opus 4.5 (copilot)
---

Your custom instructions here...
```

### Adding New Agents

1. Create a new `.chatmode.md` or `.agent.md` file in `.github/agents/`
2. Add YAML frontmatter with required fields
3. Write detailed instructions in the body
4. Reference it from Feature Builder if needed

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-agent`)
3. **Commit** your changes (`git commit -m 'Add amazing agent'`)
4. **Push** to the branch (`git push origin feature/amazing-agent`)
5. **Open** a Pull Request

### Ideas for Contributions

- 🧪 **QA Engineer Agent** - Automated test generation
- 🔒 **Security Reviewer Agent** - Security audit capabilities
- 📈 **Performance Analyst Agent** - Performance optimization
- 📖 **Documentation Writer Agent** - API docs generation

---

<p align="center">
  Made with ❤️ for developers who want superpowers
</p>

<p align="center">
  <a href="https://github.com/kasuken/copilot-devpersona/stargazers">⭐ Star this repo</a> •
  <a href="https://github.com/kasuken/copilot-devpersona/issues">🐛 Report Bug</a> •
  <a href="https://github.com/kasuken/copilot-devpersona/issues">💡 Request Feature</a>
</p>
