// Conditional field visibility rules per programme.
// Each rule returns true when the field should be shown.
// Fields with no rule are always visible.

type Values = Record<string, string>
type Rule = (v: Values) => boolean

/** Work permit values that block the rest of the form from showing. */
function workPermitOk(v: Values): boolean {
  const wp = (v.work_permit ?? '').toLowerCase()
  return !wp.includes('visa') && !wp.includes('not eligible to work')
}

/** City → municipality fields (shared across Dutch IT, Childcare, Engineering). */
const BASE_CITY_RULES: Record<string, Rule> = {
  rmt_amsterdam: (v) => v.language_course_cities === 'Amsterdam',
  rmt_rotterdam: (v) => v.language_course_cities === 'Rotterdam',
  rmt_other:     (v) => v.rmt_amsterdam === 'Other' || v.rmt_rotterdam === 'Other',
}

/** Dutch level → staatsexamen field (shared). */
const DUTCH_LEVEL: Record<string, Rule> = {
  dutch_staatsexamen: (v) => v.nederlands_niveau === 'B1' || v.nederlands_niveau === 'B2',
}

const RULES_BY_PROGRAM: Record<string, Record<string, Rule>> = {

  'dutch-it': {
    ...BASE_CITY_RULES,
    looking_for_job:          workPermitOk,
    it_degree:                (v) => workPermitOk(v) && v.looking_for_job !== 'NO',
    opleidingsniveau:         (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.it_degree === 'YES',
    it_experience:            (v) => workPermitOk(v) && v.looking_for_job !== 'NO',
    type_degree:              (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.it_experience === 'Yes',
    specialisation:           (v) => workPermitOk(v) && v.looking_for_job !== 'NO',
    sub_specialisation:       (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.specialisation === 'IT',
    sub_specialisation__ai_:  (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.specialisation === 'AI',
    please_elaborate:         (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && (
      v.specialisation === 'Other' ||
      v.sub_specialisation === 'Other' ||
      v.sub_specialisation__ai_ === 'Other'
    ),
    ...DUTCH_LEVEL,
  },

  'childcare': {
    ...BASE_CITY_RULES,
    childcare_experience:     workPermitOk,
    opleidingsniveau:         (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    type_degree:              (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    duo_recognized_degree:    (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    first_aid_certificate:    (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    nederlands_niveau:        (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    cv:                       (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    what_motivated_you_to_join_this_program_: (v) => workPermitOk(v) && v.childcare_experience !== 'No',
    ...DUTCH_LEVEL,
  },

  'engineering': {
    ...BASE_CITY_RULES,
    rmt_the_hague: (v) => v.language_course_cities === 'The Hague',
    // Override rmt_other to also cover The Hague
    rmt_other: (v) =>
      v.rmt_amsterdam === 'Other' ||
      v.rmt_rotterdam === 'Other' ||
      v.rmt_the_hague === 'Other',
    looking_for_job:                    workPermitOk,
    type_degree:                        (v) => workPermitOk(v) && v.looking_for_job !== 'NO',
    do_you_have_an_engineering_degree_: (v) => workPermitOk(v) && v.looking_for_job !== 'NO',
    opleidingsniveau:                   (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.do_you_have_an_engineering_degree_ === 'YES',
    sub_specialisation__engineering_:   (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.do_you_have_an_engineering_degree_ === 'YES',
    please_elaborate:                   (v) => workPermitOk(v) && v.looking_for_job !== 'NO' && v.sub_specialisation__engineering_ === 'Other',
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
