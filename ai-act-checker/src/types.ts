export type Language = 'en' | 'el'

export type Scope = 'eu' | 'outside' | 'personal' | 'research' | 'defence'
export type Role = 'deployer' | 'provider' | 'both'

/** The practices that Article 5 prohibits. */
export type Practice =
  | 'manipulation'
  | 'intimate'
  | 'social-scoring'
  | 'crime-prediction'
  | 'face-scraping'
  | 'emotions-at-work'
  | 'sensitive-biometrics'
  | 'live-identification'

/** The areas of Annex III, and the two kinds of products in Annex I. */
export type Area =
  | 'identification'
  | 'emotions'
  | 'infrastructure'
  | 'education'
  | 'employment'
  | 'credit'
  | 'services'
  | 'authorities'
  | 'product'
  | 'sector-product'

export type Influence = 'decides' | 'profiles' | 'assists' | 'unsure'

/** The situations in which Article 50 asks for transparency. */
export type Contact = 'talks' | 'generates' | 'deepfakes' | 'informs-public'

/** A missing key means "not answered". An empty list means "none of these". */
export interface Answers {
  scope?: Scope
  role?: Role
  practices?: Practice[]
  areas?: Area[]
  influence?: Influence
  contact?: Contact[]
}

export type QuestionId = keyof Answers

export type Tier = 'prohibited' | 'high' | 'limited' | 'minimal' | 'out-of-scope'

/** Things the visitor should know about the result, apart from the tier itself. */
export type Remark =
  | 'emotions-check'
  | 'live-exceptions'
  | 'cautious'
  | 'exempt'
  | 'becomes-provider'
  | 'existing-system'
  | 'also-transparent'

export interface Reason {
  question: QuestionId
  option: string
  /** Articles and annexes of the AI Act, such as "5(1)(a)" or "Annex III(4)". */
  refs: string[]
}

export interface Classification {
  tier: Tier
  reasons: Reason[]
  remarks: Remark[]
}

export type DutyId =
  | 'stop'
  | 'literacy'
  | 'tell-people'
  | 'mark-output'
  | 'label-deepfakes'
  | 'label-texts'
  | 'inform-biometrics'
  | 'ask-supplier'
  | 'document-exemption'
  | 'ask-exemption'
  | 'oversight'
  | 'keep-logs'
  | 'tell-workers'
  | 'tell-affected'
  | 'rights-assessment'
  | 'public-body'
  | 'risk-and-data'
  | 'documentation'
  | 'security'
  | 'conformity'
  | 'after-sale'
  | 'sector-rules'

export interface Duty {
  id: DutyId
  refs: string[]
  /** ISO date from which the rule applies. */
  from: string
  /** False for steps that the law does not ask of this company, but that follow from it. */
  binding: boolean
}

export type ControlId =
  | 'policy'
  | 'roles'
  | 'training'
  | 'inventory'
  | 'risk'
  | 'impact'
  | 'data'
  | 'testing'
  | 'suppliers'
  | 'oversight'
  | 'monitoring'
  | 'incidents'

export type Status = 'not-started' | 'in-progress' | 'implemented'
export type Readiness = Partial<Record<ControlId, Status>>
export type Priority = 'first' | 'next' | 'later'
export type Level = 'gaps' | 'partial' | 'strong'

export type AttackId = 'ask' | 'cv' | 'document'
export type ProtectionId = 'access' | 'filter' | 'human' | 'documents'
export type Outcome = 'succeeds' | 'reduced' | 'stopped'
