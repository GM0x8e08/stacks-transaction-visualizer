<ProductBrief>
  <AppName>StacksTxViz</AppName>
  
  <Overview>
    <Goal>
      A web-based tool that allows users to input a Stacks transaction ID and view
      the transaction in three modes:
      1) Raw (hex/serialized),
      2) Readable (deserialized JSON),
      3) Visual (diagram of components).
    </Goal>
    <Purpose>
      Help developers, learners, and enthusiasts explore the structure of Stacks
      transactions in both technical and intuitive ways.
    </Purpose>
  </Overview>

  <TargetAudience>
    <Group>Blockchain developers building on Stacks</Group>
    <Group>Researchers, auditors, and enthusiasts analyzing transactions</Group>
    <Group>Newcomers learning how transactions work under the hood</Group>
  </TargetAudience>

  <CoreFeatures>
    <Feature>Transaction Input Form (tx ID)</Feature>
    <Feature>Raw View (serialized hex string)</Feature>
    <Feature>Readable View (deserialized JSON with labels)</Feature>
    <Feature>Visual Diagram (auth, payload, post-conditions)</Feature>
    <Feature>Tabs/Sections for switching views</Feature>
    <Feature>Error Handling for invalid/missing tx IDs</Feature>
    <Feature>Responsive UI (desktop and mobile)</Feature>
  </CoreFeatures>

  <TechnicalRequirements>
    <Framework>
      I already have a basic Next.js project initialized. 
      You should analyze the current structure and determine what additional 
      configuration, dependencies, or files are required to implement this project. 
      Do not create a new app, extend the existing one.
    </Framework>
    <DataFetching>
      You should research and benchmark possible options to fetch transaction 
      data (e.g., Hiro API, self-hosted node, other community APIs) and present 
      pros and cons so I can decide.
    </DataFetching>
    <TransactionProcessing>
      <Library>@stacks/transactions (deserialize/serialize)</Library>
      <OptionalResearch>
        You should investigate alternative or complementary libraries for 
        handling Stacks transaction decoding.
      </OptionalResearch>
    </TransactionProcessing>
    <Visualization>
      You should research and compare different visualization options 
      (e.g., React Flow vs custom SVG), provide pros and cons, and optionally 
      generate small examples so I can evaluate the trade-offs.
    </Visualization>
    <Accessibility>aria-label on inputs and buttons</Accessibility>
    <CodeStyle>
      <Rule>Minimal, typed, well-commented</Rule>
      <Rule>Use @/imports where possible</Rule>
      <Rule>Separate server and client logic appropriately</Rule>
    </CodeStyle>
  </TechnicalRequirements>

  <DevelopmentPhases>
    You should propose and structure the development phases 
    based on this product brief, prioritizing clarity, incremental 
    functionality, and best practices.
  </DevelopmentPhases>

  <SuccessCriteria>
    You should propose measurable success metrics (technical, UX, 
    performance, and accessibility) that I can review and approve.
  </SuccessCriteria>

  <OpenQuestions>
    You should generate a list of relevant clarifying questions 
    that need to be addressed before or during development.
  </OpenQuestions>
</ProductBrief>
