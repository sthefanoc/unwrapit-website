'use client'

import {createContext} from 'react'

/** Extra key/values any parent can attach to form submissions (e.g. calculator totals). */
export const FormExtrasContext = createContext<Record<string, string> | null>(null)
