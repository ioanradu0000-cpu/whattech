import bundled from './deals.json'
import { parseDealsConfig } from '../services/dealCampaign'

export const dealsConfig = parseDealsConfig(bundled)
