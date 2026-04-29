// Conditional field visibility rules per programme.
// Each rule returns true when the field should be shown.
// Fields with no rule are always visible.

type Values = Record<string, string>
type Rule = (v: Values) => boolean

/** Normalise a field value to lowercase for case-insensitive comparisons. */
function val(v: Values, key: string): string {
  return (v[key] ?? '').toLowerCase()
}

/** Work permit values that block the rest of the form from showing. */
function workPermitOk(v: Values): boolean {
  const wp = val(v, 'work_permit')
  return !wp.includes('visa') && !wp.includes('not eligible to work')
}

/** City → municipality fields (shared across Dutch IT, Childcare, Engineering). */
const BASE_CITY_RULES: Record<string, Rule> = {
  rmt_amsterdam: (v) => val(v, 'language_course_cities') === 'amsterdam',
  rmt_rotterdam: (v) => val(v, 'language_course_cities') === 'rotterdam',
  rmt_other:     (v) => val(v, 'rmt_amsterdam') === 'other' || val(v, 'rmt_rotterdam') === 'other',
}

/** Dutch level → staatsexamen field (shared). */
const DUTCH_LEVEL: Record<string, Rule> = {
  dutch_staatsexamen: (v) => val(v, 'nederlands_niveau') === 'b1' || val(v, 'nederlands_niveau') === 'b2',
}

const RULES_BY_PROGRAM: Record<string, Record<string, Rule>> = {

  'dutch-it': {
    ...BASE_CITY_RULES,
    looking_for_job:          workPermitOk,
    it_degree:                (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no',
    opleidingsniveau:         (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'it_degree') === 'yes',
    it_experience:            (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no',
    type_degree:              (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'it_experience') === 'yes',
    specialisation:           (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no',
    sub_specialisation:       (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'specialisation') === 'it',
    sub_specialisation__ai_:  (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'specialisation') === 'ai',
    please_elaborate:         (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && (
      val(v, 'specialisation') === 'other' ||
      val(v, 'sub_specialisation') === 'other' ||
      val(v, 'sub_specialisation__ai_') === 'other'
    ),
    ...DUTCH_LEVEL,
  },

  'childcare': {
    ...BASE_CITY_RULES,
    childcare_experience:     workPermitOk,
    opleidingsniveau:         (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    type_degree:              (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    duo_recognized_degree:    (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    first_aid_certificate:    (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    nederlands_niveau:        (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    cv:                       (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    what_motivated_you_to_join_this_program_: (v) => workPermitOk(v) && val(v, 'childcare_experience') !== 'no',
    ...DUTCH_LEVEL,
  },

  'engineering': {
    ...BASE_CITY_RULES,
    rmt_the_hague: (v) => val(v, 'language_course_cities') === 'the hague',
    // Override rmt_other to also cover The Hague
    rmt_other: (v) =>
      val(v, 'rmt_amsterdam') === 'other' ||
      val(v, 'rmt_rotterdam') === 'other' ||
      val(v, 'rmt_the_hague') === 'other',
    looking_for_job:                    workPermitOk,
    type_degree:                        (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no',
    do_you_have_an_engineering_degree_: (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no',
    opleidingsniveau:                   (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'do_you_have_an_engineering_degree_') === 'yes',
    sub_specialisation__engineering_:   (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'do_you_have_an_engineering_degree_') === 'yes',
    please_elaborate:                   (v) => workPermitOk(v) && val(v, 'looking_for_job') !== 'no' && val(v, 'sub_specialisation__engineering_') === 'other',
    ...DUTCH_LEVEL,
  },

  // Equals in Tech — no conditional fields
  'equals-in-tech': {},
}

export function isFieldVisible(
  fieldName: string,
  programSlug: string,
  values: Values,
): boolean {
  const rules = RULES_BY_PROGRAM[programSlug]
  if (!rules) return true
  const rule = rules[fieldName]
  if (!rule) return true // No rule = always visible
  return rule(values)
}
