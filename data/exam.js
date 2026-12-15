/**
 * Банк вопросов для режима «Мок-экзамен» (`#/exam`).
 *
 * Домены, веса и вопросы сверены с Exam Guide v1.2 (декабрь 2026) и с таблицей
 * воспоминаний коллег: 60 вопросов, 120 минут, проходной балл 720 из 1000
 * по шкале 100–1000. Вопросы сценарные: несколько вариантов рабочие, но
 * лучший один.
 *
 * Это не настоящие вопросы экзамена, а свои формулировки по тем же ситуациям —
 * проверяется логика выбора. Текст английский: экзамен сдаётся на английском.
 *
 * Вопрос: { id, domain, topic, q, options: [...], answer: <индекс>, why }
 * Правильный ответ хранится индексом: варианты перемешиваются при показе.
 */

export const DOMAINS = [
  { id: 'D1', title: 'Agentic Architecture & Orchestration', weight: 27 },
  { id: 'D2', title: 'Tool Design & MCP Integration', weight: 18 },
  { id: 'D3', title: 'Claude Code Configuration & Workflows', weight: 20 },
  { id: 'D4', title: 'Prompt Engineering & Structured Output', weight: 20 },
  { id: 'D5', title: 'Context Management & Reliability', weight: 15 },
];

export const QUESTIONS = [
  /* ── D1 · Agentic Architecture & Orchestration (27%) ───── */
  {
    id: 'D1-01', domain: 'D1', topic: 'Agent resilience & recovery',
    q: 'A multi-agent run crashes midway; every agent had completed part of its work. What lets the system resume with the least data loss?',
    options: [
      'Each agent exports its state to a known location, and on resume the coordinator loads a manifest and injects that state into the agent prompts',
      'Each agent remembers where it stopped and recovers on its own at the next launch',
      'The coordinator decides at runtime what has to be redone',
      'Each agent provisions its own database',
    ],
    answer: 0,
    why: 'Structured state exports plus a manifest the coordinator loads on resume: state outlives the process, and the coordinator — the only component that sees the whole run — reassembles it.',
  },
  {
    id: 'D1-02', domain: 'D1', topic: 'Coordinator-to-agent data passing',
    q: 'The Searcher finishes, but the Synthesizer reports it received no findings. Which data flow is reliable?',
    options: [
      'The coordinator takes the Searcher output and explicitly injects it into the Synthesizer prompt',
      'The Searcher calls the Synthesizer directly and hands the data over',
      'Both agents read a shared transcript and work it out themselves',
      'The Synthesizer repeats the search on its own',
    ],
    answer: 0,
    why: 'Sub-agents do not talk to each other: all coordination, including passing data, goes through the orchestrator.',
  },
  {
    id: 'D1-03', domain: 'D1', topic: 'Tool surface per role',
    q: 'Four agents share 18 tools and keep calling the wrong ones. What is the most effective fix?',
    options: [
      'Restrict each agent to the four or five tools relevant to its role',
      'List every tool with its description in the system prompt',
      'Raise temperature so the agent explores more options',
      'Merge all tools into one general-purpose tool',
    ],
    answer: 0,
    why: 'The wider the tool surface, the higher the chance of a wrong pick; narrowing it per role is the most direct remedy.',
  },
  {
    id: 'D1-04', domain: 'D1', topic: 'Parallel execution',
    q: 'A coordinator invokes three independent sub-agents one per turn and the run takes too long. What should change?',
    options: [
      'Emit all three Task tool calls in a single coordinator response',
      'Merge the three sub-agents into a single agent',
      'Raise max_tokens so each agent answers faster',
      'Switch to a cheaper model',
    ],
    answer: 0,
    why: 'Parallel sub-agents are spawned by multiple Task calls in one response, not across separate turns; for independent work, sequencing is pure wasted latency.',
  },
  {
    id: 'D1-05', domain: 'D1', topic: 'Long sub-task parallelism',
    q: 'In a legal-analysis system the document agent needs over two minutes for a case with twelve precedents. How do you mitigate it?',
    options: [
      'Have the coordinator partition the precedents and spawn several document agents in parallel, then combine the results',
      'Let the document agent spawn its own sub-agents, each handling a subset of precedents',
      'Create a hierarchy that recursively checks each precedent as needed',
      'Raise the step budget and wait',
    ],
    answer: 0,
    why: 'Exam Guide 1.2–1.3: the coordinator partitions scope across sub-agents, spawns them in parallel and aggregates results; all communication goes through it. Sub-agents do not spawn their own sub-agents. (In the colleagues\' recollection the respondent picked the nested option, but the guide supports this one.)',
  },
  {
    id: 'D1-06', domain: 'D1', topic: 'Citation preservation',
    q: 'Document and web sub-agents return findings, but the summarizer strips every source citation. What fixes it?',
    options: [
      'Require all agents to return structured data carrying source metadata',
      'Ask the summarizer to add source links from memory',
      'Increase the context window',
      'Store sources in a separate file and attach it to the report',
    ],
    answer: 0,
    why: 'If the source is part of the response structure, there is nothing to lose during summarization.',
  },
  {
    id: 'D1-07', domain: 'D1', topic: 'Error-handling boundary',
    q: 'A search sub-agent hits a timeout from an external service. Where should it be handled?',
    options: [
      'Retry locally inside the sub-agent; if it still fails, report to the coordinator the failure type, attempted query and partial results',
      'Fail immediately and surface the error to the user',
      'Pass every error to the coordinator without retrying',
      'Ignore it and return an empty result marked as success',
    ],
    answer: 0,
    why: 'Transient failures are recovered locally; only what cannot be resolved goes up, with enough context for the coordinator to decide. Empty-as-success hides the failure.',
  },
  {
    id: 'D1-08', domain: 'D1', topic: 'Agent loop termination',
    q: 'How should an agent loop decide whether to continue?',
    options: [
      'Continue while stop_reason is "tool_use"; stop when it is "end_turn"',
      'Stop when the model says the word done in its text',
      'Run a fixed number of iterations and stop',
      'Stop as soon as the response contains any assistant text',
    ],
    answer: 0,
    why: 'Exam Guide 1.1: control flow follows stop_reason. Parsing natural language, arbitrary iteration caps as the primary stop, and checking for assistant text are named anti-patterns (a cap is only a safety net).',
  },
  {
    id: 'D1-09', domain: 'D1', topic: 'Format normalization',
    q: 'Three MCP tools return dates as Unix timestamps, ISO 8601 and custom strings, and the agent reasons poorly over them. Best approach?',
    options: [
      'A PostToolUse hook that normalizes every result to one format before the model sees it',
      'Few-shot examples for parsing each format in the system prompt',
      'Another agent that translates between formats',
      'An instruction asking the model to convert dates itself',
    ],
    answer: 0,
    why: 'A deterministic transformation belongs in code; PostToolUse hooks intercept tool results before the model processes them.',
  },
  {
    id: 'D1-10', domain: 'D1', topic: 'When not to use agents',
    q: 'A workflow has five steps that are known in advance and never change. What should you build?',
    options: [
      'A pipeline in code that calls the model on the individual steps',
      'An agent that plans the steps each run',
      'A multi-agent system with one agent per step',
      'A single prompt that describes all five steps',
    ],
    answer: 0,
    why: 'Known steps belong in code: reproducible, testable and no tokens spent on re-planning what you already know.',
  },
  {
    id: 'D1-11', domain: 'D1', topic: 'Sub-agent context isolation',
    q: 'Why give a research sub-agent its own context window instead of doing the reading in the main session?',
    options: [
      'It reads a large volume and returns a summary, so the main context stays usable',
      'It makes the model answer faster',
      'It guarantees the sub-agent sees the main conversation',
      'It removes the need for a step budget',
    ],
    answer: 0,
    why: 'Context isolation is the main reason to split work: the heavy reading stays out of the orchestrator window.',
  },
  {
    id: 'D1-12', domain: 'D1', topic: 'Diagnosing aggregate metrics',
    q: 'Overall success rate is 92% but complaints keep arriving. How do you find the problem?',
    options: [
      'Group the metric by request category and look for the failing sub-group',
      'Raise the success threshold and measure again',
      'Double the size of the test set',
      'Compare only the averages before and after',
    ],
    answer: 0,
    why: 'An average hides a failure concentrated in one narrow category; grouping exposes it.',
  },
  {
    id: 'D1-13', domain: 'D1', topic: 'Human in the loop',
    q: 'Which step in an autonomous agent flow should require explicit human confirmation?',
    options: [
      'Any irreversible action: sending email, deleting data, payments, publishing',
      'Every tool call, so nothing happens unsupervised',
      'Only calls that previously failed',
      'None, provided the system prompt forbids risky actions',
    ],
    answer: 0,
    why: 'The gate is drawn by reversibility, not by the model confidence or by a prompt instruction that can be talked around.',
  },
  {
    id: 'D1-14', domain: 'D1', topic: 'Sub-agent communication',
    q: 'Two specialist agents need data from each other mid-run. What is the correct design?',
    options: [
      'Route both exchanges through the coordinator, which owns the state',
      'Let them call each other directly to save a hop',
      'Give both agents access to a shared mutable scratch variable',
      'Merge them into one agent with both tool sets',
    ],
    answer: 0,
    why: 'Direct agent-to-agent traffic removes the single place where run state is visible and makes failures hard to diagnose.',
  },

  {
    id: 'D1-15', domain: 'D1', topic: 'Programmatic prerequisites',
    q: 'In 12% of cases the support agent skips get_customer and calls lookup_order with only the stated name, causing wrong refunds. Most effective fix?',
    options: [
      'Programmatically block lookup_order and process_refund until get_customer has returned a verified customer ID',
      'State in the system prompt that verification is mandatory',
      'Add few-shot examples that always call get_customer first',
      'Add a routing classifier that enables only some tools per request',
    ],
    answer: 0,
    why: 'When a sequence is required for critical business logic, programmatic enforcement is deterministic; prompts and examples are probabilistic, and routing addresses availability, not order.',
  },

  /* ── D2 · Tool Design & MCP Integration (18%) ──────────── */
  {
    id: 'D2-01', domain: 'D2', topic: 'MCP error reporting',
    q: 'Three MCP tools fail with 400, 404 and 503. How should these be reported back to the model?',
    options: [
      'Return them as tool results marked with isError so the model can react',
      'Raise all three as protocol-level RPC errors',
      'Mark only the 503 as a tool error and swallow the rest',
      'Return empty results and let the model infer that something failed',
    ],
    answer: 0,
    why: 'Tool-level failures belong in the tool result with the error flag: the loop continues and the model can retry or report honestly.',
  },
  {
    id: 'D2-02', domain: 'D2', topic: 'Tool description quality',
    q: 'You added a specialized extract_function tool, but the agent keeps using basic text editing commands instead. Most likely cause?',
    options: [
      'The description does not explain why this tool is safer or more precise than the generic alternative',
      'The tool schema has too many optional fields',
      'The model temperature is too low',
      'The tool was registered after the session started',
    ],
    answer: 0,
    why: 'A minimal description cannot beat the model bias toward familiar generic commands; the description has to state the advantage explicitly.',
  },
  {
    id: 'D2-03', domain: 'D2', topic: 'Tool selection without editing descriptions',
    q: 'Monitoring shows the model calling the wrong tool, and you cannot modify the tool descriptions. What helps most?',
    options: [
      'Add few-shot examples that show the correct choice and explain it',
      'Add a line asking the model to think more carefully',
      'Add a PreToolUse hook that rewrites the call',
      'Set tool_choice to any',
    ],
    answer: 0,
    why: 'When descriptions are fixed, demonstrated choices steer behaviour; a politeness line does not, and forcing a call hides the problem.',
  },
  {
    id: 'D2-04', domain: 'D2', topic: 'Batch API vs regular API',
    q: 'A PR system has a fast blocking check and a slow documentation-compliance review. Where does the Batch API fit?',
    options: [
      'The slow compliance review goes to Batch; the blocking check stays on the regular API',
      'Both go to Batch to halve the cost',
      'Both stay on the regular API for consistency',
      'The blocking check goes to Batch because it runs most often',
    ],
    answer: 0,
    why: 'Batch trades latency for half price, so it suits work nobody is waiting on; anything that blocks a merge needs the synchronous path.',
  },
  {
    id: 'D2-05', domain: 'D2', topic: 'Tool dependency chains',
    q: 'Tool C always calls tool A to resolve an address, even when the caller already has the property id, and A sometimes fails. Best fix?',
    options: [
      'Let tool C accept the property id directly and resolve the address itself when it is missing',
      'Add retries around tool A',
      'Create another address tool as a fallback',
      'Ask the model to call A first and pass the result',
    ],
    answer: 0,
    why: 'Removing the mandatory hop removes both the latency and the failure mode; retries only soften a dependency that should not be there.',
  },
  {
    id: 'D2-06', domain: 'D2', topic: 'Race conditions between tools',
    q: 'get_availability returns slots and book_appointment books one, but 15% of bookings fail because the slot was taken in between. Best design?',
    options: [
      'Combine the two into one atomic operation that selects and books in a single call',
      'Ask the user to retry when booking fails',
      'Have the model call get_availability twice to confirm',
      'Add a longer timeout to book_appointment',
    ],
    answer: 0,
    why: 'The gap between read and write is the bug; closing it atomically removes the race rather than papering over it.',
  },
  {
    id: 'D2-07', domain: 'D2', topic: 'Batch failure recovery',
    q: 'An overnight batch of 10,000 extraction jobs returns 300 failures for exceeding the context length. Preferred recovery?',
    options: [
      'Re-submit only the 300 failures split into chunks and combine the extraction results',
      'Re-submit all 10,000 jobs with a larger max_tokens',
      'Re-submit all 10,000 jobs on a different model',
      'Re-submit the 300 failures unchanged and hope they fit',
    ],
    answer: 0,
    why: 'Only the oversized inputs need work, and the fix for an input that does not fit is splitting it, not retrying it unchanged.',
  },
  {
    id: 'D2-08', domain: 'D2', topic: 'Why MCP',
    q: 'What is the practical advantage of using an existing MCP server over calling the vendor API directly?',
    options: [
      'The tool schemas and their implementations are already written and maintained for you',
      'MCP servers run as compiled binaries, so calls are faster',
      'MCP retries failed calls automatically with no work on your side',
      'MCP removes the need for the model to choose tools',
    ],
    answer: 0,
    why: 'MCP is about who wrote the two halves of each tool — schema and implementation — not about speed or automatic reliability.',
  },
  {
    id: 'D2-09', domain: 'D2', topic: 'MCP context cost',
    q: 'Three MCP servers are connected but rarely used. What is the cost?',
    options: [
      'Their tool definitions occupy the context window on every request',
      'Nothing, until a tool from them is actually called',
      'They add latency to every model response',
      'They override the permissions of local tools',
    ],
    answer: 0,
    why: 'Tool definitions are part of the request, so unused servers quietly shrink the context available for real work.',
  },

  {
    id: 'D2-10', domain: 'D2', topic: 'Structured error metadata',
    q: 'A refund tool rejects a request because it violates company policy. What should the tool return?',
    options: [
      'isError with a business error category, isRetryable: false and a customer-friendly explanation',
      'A generic "Operation failed" message',
      'An empty result so the agent moves on',
      'isError with isRetryable: true so the agent tries again',
    ],
    answer: 0,
    why: 'Structured metadata lets the agent choose: retry transient errors, fix validation errors, and explain business-rule violations instead of wasting retries.',
  },

  /* ── D3 · Claude Code Configuration & Workflows (20%) ──── */
  {
    id: 'D3-01', domain: 'D3', topic: 'Local vs shared configuration',
    q: 'Three developers say Claude Code follows the team conventions, but a new joiner reports it does not. Most likely cause?',
    options: [
      'The conventions live in the developers\' user-level ~/.claude/CLAUDE.md instead of the project CLAUDE.md in the repository',
      'The new joiner installed an older CLI version',
      'The repository is missing a .gitignore entry',
      'The new joiner has no API key',
    ],
    answer: 0,
    why: 'User-level instructions apply only to that user and are not shared via version control; team conventions belong in the project-level CLAUDE.md.',
  },
  {
    id: 'D3-02', domain: 'D3', topic: 'Bulk rename across a codebase',
    q: 'You need to find every usage of load_document across 200+ files before renaming it. Which tool do you reach for first?',
    options: [
      'Grep, to search file contents across the tree',
      'Glob, to list files by name pattern',
      'Read, opening the files one by one',
      'Bash, running an interactive editor',
    ],
    answer: 0,
    why: 'Glob matches paths, Grep matches contents; finding usages is a content search, and reading files one by one burns context for nothing.',
  },
  {
    id: 'D3-03', domain: 'D3', topic: 'Long session consistency',
    q: 'During a long exploration session the agent starts contradicting itself about the code structure. Most effective remedy?',
    options: [
      'Keep a persistent scratchpad file where the agent records source-of-truth findings',
      'Increase the context window size',
      'Ask the agent to re-read every file at each step',
      'Lower the temperature',
    ],
    answer: 0,
    why: 'Findings written to a file survive compaction and context churn; everything held only in the conversation degrades as it grows.',
  },
  {
    id: 'D3-04', domain: 'D3', topic: 'Resuming and forking',
    q: 'You analyzed a module three days ago; a few files changed since. Now you want to compare two refactoring approaches from that analysis. How should you proceed?',
    options: [
      'Resume the named session, tell it which files changed, then fork into two branches — one per approach',
      'Start a fresh session and re-explain the whole module',
      'Resume and assume the agent knows about the commits since then',
      'Try both approaches one after another in the same resumed session',
    ],
    answer: 0,
    why: 'Resume keeps the analysis when it is mostly valid, the agent must be told about file changes, and fork_session creates independent branches from a shared baseline.',
  },
  {
    id: 'D3-05', domain: 'D3', topic: 'Coverage analysis on a legacy module',
    q: 'An agent asked to find untested code in a 45-file legacy module reads eight files and starts degrading. Better approach?',
    options: [
      'Spawn sub-agents that each explore a slice and return summaries',
      'Ask it to read all 45 files in one pass',
      'Raise the step budget and let it continue',
      'Switch to a model with a larger context window',
    ],
    answer: 0,
    why: 'The failure is context exhaustion, so the fix is splitting the reading across isolated contexts that return summaries.',
  },
  {
    id: 'D3-06', domain: 'D3', topic: 'Deterministic enforcement',
    q: 'Formatting must run after every file write, without exception. How do you implement it?',
    options: [
      'A PostToolUse hook that runs the formatter',
      'A line in CLAUDE.md asking the agent to format after writing',
      'A skill with a description mentioning formatting',
      'A reminder in the system prompt',
    ],
    answer: 0,
    why: 'Hooks are executed by the harness and always run; instructions are requests the model usually follows, which is not the same as always.',
  },
  {
    id: 'D3-07', domain: 'D3', topic: 'Skill vs CLAUDE.md',
    q: 'A ten-step PR review checklist is needed only when reviewing. Where does it belong?',
    options: [
      'In a skill, whose description names reviewing as the trigger',
      'In CLAUDE.md, so it is always available',
      'In a slash command the reviewer types each time',
      'In the system prompt of every session',
    ],
    answer: 0,
    why: 'CLAUDE.md is loaded into every request; procedure needed occasionally belongs in a skill that loads on demand.',
  },
  {
    id: 'D3-08', domain: 'D3', topic: 'Plan mode',
    q: 'A library migration touches 45 files and there are several valid approaches. How should the session start?',
    options: [
      'In plan mode, so the approach is agreed before any file changes',
      'In accept-edits mode, reviewing the diff afterwards',
      'In bypass mode, to avoid interruptions',
      'With a single prompt describing the desired end state',
    ],
    answer: 0,
    why: 'When several approaches are valid, the decision point comes before the edits, not after; plan mode is exactly that gate.',
  },
  {
    id: 'D3-09', domain: 'D3', topic: 'Subagents and skills',
    q: 'A custom sub-agent must apply the team accessibility skill from its very first step. What is the most reliable setup?',
    options: [
      'List the skill in the sub-agent\'s `skills` frontmatter field',
      'Nothing — sub-agents inherit the skills already invoked in the main conversation',
      'Rely on the sub-agent to find the skill through the Skill tool when it seems relevant',
      'Mention the skill name in the request to the main agent',
    ],
    answer: 0,
    why: 'The `skills` field preloads the full skill content into the sub-agent at startup. Sub-agents start without the parent\'s history or invoked skills; they can still call unlisted skills via the Skill tool, but only if they decide to — not guaranteed. Built-in sub-agents do not preload skills.',
  },
  {
    id: 'D3-10', domain: 'D3', topic: 'Headless automation',
    q: 'A nightly job must run Claude Code unattended and feed the result into a script. Which setup is right?',
    options: [
      'Headless mode with JSON output, a restricted tool list and a spend cap',
      'An interactive session left running in a terminal',
      'Headless mode with full permissions so nothing blocks',
      'A plan-mode session scheduled by cron',
    ],
    answer: 0,
    why: 'Unattended means nobody can answer a prompt: output must be machine-readable and both tools and budget bounded up front.',
  },

  {
    id: 'D3-11', domain: 'D3', topic: 'Path-specific rules',
    q: 'Test files sit next to the code across the whole repo, and all of them must follow the same testing conventions. Most maintainable setup?',
    options: [
      'A .claude/rules/ file with paths: ["**/*.test.tsx"] in its YAML frontmatter',
      'All conventions in the root CLAUDE.md under headers',
      'A skill per code type with the conventions in SKILL.md',
      'A CLAUDE.md in every subdirectory',
    ],
    answer: 0,
    why: 'Glob-scoped rules load only for matching files regardless of directory; subdirectory CLAUDE.md files are directory-bound and skills load on demand.',
  },
  {
    id: 'D3-12', domain: 'D3', topic: 'Team slash commands',
    q: 'A /review command must be available to every developer who clones the repository. Where does it go?',
    options: [
      '.claude/commands/ in the repository',
      '~/.claude/commands/ on each machine',
      'The project CLAUDE.md',
      'A commands array in .claude/config.json',
    ],
    answer: 0,
    why: 'Project-scoped commands are version-controlled; ~/.claude/commands/ is personal, CLAUDE.md holds instructions, and config.json commands do not exist.',
  },
  {
    id: 'D3-13', domain: 'D3', topic: 'Non-interactive CI',
    q: 'A pipeline runs claude "Analyze this PR for security issues" and the job hangs waiting for input. Correct fix?',
    options: [
      'Add the -p flag',
      'Set CLAUDE_HEADLESS=true',
      'Redirect stdin from /dev/null',
      'Add a --batch flag',
    ],
    answer: 0,
    why: '-p (--print) runs non-interactively: process the prompt, print the result, exit. The other options do not exist or are workarounds.',
  },

  /* ── D4 · Prompt Engineering & Structured Output (20%) ─── */
  {
    id: 'D4-01', domain: 'D4', topic: 'Schema design for uncertainty',
    q: 'A review-analysis schema has pros, cons and sentiment. The model invents pros and misses sarcasm. Best schema change?',
    options: [
      'Make pros and cons optional and add both neutral and unclear sentiment values',
      'Require at least one pro and one con so the output is always complete',
      'Replace the arrays with free-form text',
      'Add more fields describing tone',
    ],
    answer: 0,
    why: 'A schema with no way to say nothing found forces fabrication; giving the model legal ways to express absence and ambiguity removes the pressure.',
  },
  {
    id: 'D4-02', domain: 'D4', topic: 'Structure vs instruction',
    q: 'The model keeps treating text inside an attached document as instructions. Most reliable fix?',
    options: [
      'Wrap the document in explicit tags and state that tagged content is data, not instructions',
      'Write the instruction in capital letters',
      'Repeat the instruction after the document',
      'Lower the temperature to zero',
    ],
    answer: 0,
    why: 'Explicit boundaries solve the confusion structurally; emphasis and repetition do not survive a determined injection.',
  },
  {
    id: 'D4-03', domain: 'D4', topic: 'Few-shot on ambiguous cases',
    q: 'Classification is correct on clear cases and wrong on ambiguous ones. What helps most?',
    options: [
      'Add few-shot examples that show exactly the ambiguous cases labelled correctly',
      'Add more instructions describing the categories',
      'Raise the effort level',
      'Ask the model to be more careful',
    ],
    answer: 0,
    why: 'Ambiguity is where descriptions run out; labelled borderline examples are the cheapest way to transfer the judgment you want.',
  },
  {
    id: 'D4-04', domain: 'D4', topic: 'Structured output vs parsing',
    q: 'A downstream service parses the model answer with regular expressions and breaks whenever the wording changes. Most reliable fix?',
    options: [
      'Define an extraction tool with a JSON schema, force it with tool_choice, and read the fields from the tool_use input',
      'Pin the model version so the wording stays stable',
      'Add an instruction to always answer in the same format',
      'Post-process the text with a second model call',
    ],
    answer: 0,
    why: 'Tool use with a JSON schema is the most reliable way to get schema-compliant output with no syntax errors; semantic validation is still needed.',
  },
  {
    id: 'D4-05', domain: 'D4', topic: 'System vs user content',
    q: 'Which content belongs in the system prompt rather than the user message?',
    options: [
      'The stable role, rules and output conventions that apply to every request',
      'The current question and its attachments',
      'The retrieved documents for this request',
      'The conversation history',
    ],
    answer: 0,
    why: 'Stable content first also keeps the cached prefix intact; per-request material belongs after it.',
  },
  {
    id: 'D4-06', domain: 'D4', topic: 'Negative instructions',
    q: 'Which instruction is more likely to produce the behaviour you want?',
    options: [
      'Answer in one short paragraph',
      'Do not write long answers',
      'Avoid being verbose',
      'Never produce walls of text',
    ],
    answer: 0,
    why: 'A positive instruction gives a target to hit; prohibitions leave the model to guess what acceptable looks like.',
  },
  {
    id: 'D4-07', domain: 'D4', topic: 'Nullable fields',
    q: 'An extraction schema requires an invoice date, but some scanned invoices genuinely have none. What should the schema do?',
    options: [
      'Allow the field to be null and require a reason or confidence alongside it',
      'Keep it required so the output is always complete',
      'Default it to today when missing',
      'Drop the field from the schema',
    ],
    answer: 0,
    why: 'A required field with no legal empty value guarantees invented data; nullability plus a stated reason keeps the record honest.',
  },
  {
    id: 'D4-08', domain: 'D4', topic: 'Prompt iteration',
    q: 'You changed a prompt and the two examples you tried look better. What should happen before shipping?',
    options: [
      'Run the fixed evaluation set and compare the scores before and after',
      'Ship it, since the examples improved',
      'Ask the model whether the new prompt is better',
      'Roll it out to a share of traffic and watch complaints',
    ],
    answer: 0,
    why: 'Two samples cannot separate improvement from variance; a fixed set is what makes the comparison meaningful.',
  },
  {
    id: 'D4-09', domain: 'D4', topic: 'Chain of thought',
    q: 'On multi-step reasoning the model answers too quickly and gets it wrong. First thing to try?',
    options: [
      'Ask it to work through the steps before giving the answer, or raise the effort level',
      'Increase max_tokens',
      'Lower the temperature to zero',
      'Split the request into two separate prompts',
    ],
    answer: 0,
    why: 'The failure is not enough reasoning before the answer, which is exactly what step-by-step prompting and higher effort buy.',
  },
  {
    id: 'D4-10', domain: 'D4', topic: 'Grading criteria',
    q: 'An LLM judge gives nearly every answer a seven out of ten. What is missing?',
    options: [
      'Explicit criteria plus a request for strengths, weaknesses and reasoning behind the score',
      'A larger model for the judge',
      'More test cases',
      'A lower temperature on the judge',
    ],
    answer: 0,
    why: 'Without stated criteria a judge regresses to the middle of the scale; asking for justification forces the score to mean something.',
  },

  {
    id: 'D4-11', domain: 'D4', topic: 'Explicit review criteria',
    q: 'An automated reviewer floods PRs with false positives; the prompt says "only report high-confidence findings". What improves precision?',
    options: [
      'Specific criteria for what to report (bugs, security) and what to skip (minor style, local patterns), with severity examples',
      'A stronger instruction to be conservative',
      'Asking the model to rate its confidence and filter below 8',
      'Running the review twice and keeping only repeated findings',
    ],
    answer: 0,
    why: 'Vague confidence-based instructions do not improve precision; explicit categorical criteria do. High false-positive categories can be disabled temporarily while they are fixed.',
  },
  {
    id: 'D4-12', domain: 'D4', topic: 'Multi-pass review',
    q: 'A single-pass review of a 14-file PR is shallow on some files and contradicts itself. How should it be restructured?',
    options: [
      'Per-file passes for local issues plus a separate cross-file integration pass',
      'Require PRs of at most 3–4 files',
      'Use a model with a larger context window',
      'Run three full passes and keep issues found at least twice',
    ],
    answer: 0,
    why: 'The root cause is attention dilution; focused passes give consistent depth, and the integration pass catches cross-file issues. Consensus filtering suppresses real bugs.',
  },
  {
    id: 'D4-13', domain: 'D4', topic: 'Independent review',
    q: 'Claude generated a module in a session; you want the strongest review of it. What do you do?',
    options: [
      'Review it with a second, independent Claude instance without the generator\'s context',
      'Ask the same session to critically review its own code',
      'Enable extended thinking in the same session and ask for a review',
      'Ask the same session to rate its confidence in each part',
    ],
    answer: 0,
    why: 'A model keeps its reasoning context and rarely questions its own decisions; an independent instance catches more than self-review or extended thinking.',
  },

  /* ── D5 · Context Management & Reliability (15%) ───────── */
  {
    id: 'D5-01', domain: 'D5', topic: 'Cost of long conversations',
    q: 'Why does each turn of a long agent conversation cost more than the last?',
    options: [
      'The whole history is resent with every request and billed as input again',
      'The model slows down as the session ages',
      'The provider charges a session fee per turn',
      'Tool definitions are re-registered on each call',
    ],
    answer: 0,
    why: 'There is no server-side memory: context is resent in full on every request, so growth in history is growth in cost.',
  },
  {
    id: 'D5-02', domain: 'D5', topic: 'Case facts',
    q: 'Deep into a support conversation, the summarized history has turned "$247.50 refund for order #8841, promised by Friday" into "customer wants a refund". What fixes it?',
    options: [
      'Keep a persistent "case facts" block (amounts, dates, order numbers, promises) in every prompt, outside the summarized history',
      'Summarize more often so the summary stays fresh',
      'Lower the temperature',
      'Switch to a model with a larger context window',
    ],
    answer: 0,
    why: 'Progressive summarization blurs numbers, dates and customer expectations; transactional facts must live outside the summary.',
  },
  {
    id: 'D5-03', domain: 'D5', topic: 'Compaction vs context editing',
    q: 'A long agent run is approaching the context limit while the early tool results are no longer needed. What fits best?',
    options: [
      'Clear the stale tool results and keep a summary of what they established',
      'Start a new session and lose the state',
      'Raise max_tokens',
      'Switch to a model with a smaller context so it compacts sooner',
    ],
    answer: 0,
    why: 'Reliability over long runs comes from pruning what no longer matters while preserving the conclusions it produced.',
  },
  {
    id: 'D5-04', domain: 'D5', topic: 'Position effects',
    q: 'A synthesis agent receives a long aggregated input and keeps missing findings from the middle sections. What helps?',
    options: [
      'Put a key-findings summary at the beginning and organize the details under explicit section headers',
      'Repeat the whole input twice',
      'Ask the model to read carefully',
      'Raise max_tokens',
    ],
    answer: 0,
    why: 'Lost in the middle: models reliably use the beginning and end of long inputs; position-aware ordering and headers mitigate it.',
  },
  {
    id: 'D5-05', domain: 'D5', topic: 'Partial results',
    q: 'One of five sources is unavailable during a research run. What should the system do?',
    options: [
      'Return what it gathered and state explicitly which source is missing',
      'Fail the whole run so nobody acts on partial data',
      'Silently continue with four sources',
      'Retry the failing source until it answers',
    ],
    answer: 0,
    why: 'Degrading gracefully keeps the work useful while naming the gap; silence hides it and total failure throws away good results.',
  },
  {
    id: 'D5-06', domain: 'D5', topic: 'Idempotency under retries',
    q: 'A tool call times out after the downstream order was actually created. The agent retries. What prevents a duplicate order?',
    options: [
      'An idempotency key so the repeated call returns the original order',
      'A longer timeout on the tool',
      'An instruction telling the agent not to retry',
      'A confirmation step before every retry',
    ],
    answer: 0,
    why: 'Retries are inevitable in agent loops, so the downstream operation has to be safe to repeat by design.',
  },
  {
    id: 'D5-07', domain: 'D5', topic: 'Observability of agent runs',
    q: 'An agent produced a wrong answer and the logs contain only the final text. What is missing?',
    options: [
      'A trace of the run: each step, tool call, arguments, result and token usage',
      'A longer retention period for the logs',
      'The system prompt used for that request',
      'The model version',
    ],
    answer: 0,
    why: 'Agents fail along a trajectory; without the step-by-step record you cannot see where it turned the wrong way.',
  },
  {
    id: 'D5-08', domain: 'D5', topic: 'Escalation calibration',
    q: 'First-contact resolution is 55%: the agent escalates simple cases and handles policy exceptions itself. Best first fix?',
    options: [
      'Explicit escalation criteria with few-shot examples of escalate vs resolve in the system prompt',
      'Escalate when the model\'s self-reported confidence is below a threshold',
      'Train a separate classifier on historical tickets',
      'Escalate when sentiment analysis detects frustration',
    ],
    answer: 0,
    why: 'The root cause is unclear decision boundaries. Self-reported confidence is poorly calibrated, sentiment does not track complexity, and a classifier is premature.',
  },
  {
    id: 'D5-09', domain: 'D5', topic: 'Explicit human request',
    q: 'A customer writes: "I want to talk to a person." The issue looks simple. What should the agent do?',
    options: [
      'Hand off to a human immediately, with a structured summary',
      'Investigate first, then offer a human if it cannot solve it',
      'Explain that it can probably solve it and continue',
      'Ask why they prefer a human',
    ],
    answer: 0,
    why: 'Explicit requests for a human are honored immediately. Offering to resolve fits frustration without an explicit request.',
  },
  {
    id: 'D5-10', domain: 'D5', topic: 'Multiple matches',
    q: 'get_customer returns three accounts named "Anna Lee". What should the agent do?',
    options: [
      'Ask the customer for an additional identifier',
      'Pick the most recently active account',
      'Pick the account whose city matches the phone area code',
      'Escalate to a human immediately',
    ],
    answer: 0,
    why: 'Multiple matches require clarification, not heuristic selection.',
  },
  {
    id: 'D5-11', domain: 'D5', topic: 'Human review sampling',
    q: 'Extraction accuracy is 97% overall and the team wants to stop reviewing high-confidence results. What first?',
    options: [
      'Check accuracy by document type and field, and keep stratified random sampling of high-confidence extractions',
      'Stop reviewing everything above 0.9 confidence',
      'Raise the threshold to 0.99 and stop reviewing',
      'Review a random 1% of all documents only',
    ],
    answer: 0,
    why: 'An aggregate can hide failures on specific types or fields; segment-level validation and ongoing stratified sampling come before reducing review.',
  },

];

export const questionsFor = (domainId) =>
  (domainId ? QUESTIONS.filter((q) => q.domain === domainId) : QUESTIONS);

export const domainTitle = (id) => DOMAINS.find((d) => d.id === id)?.title || id;
