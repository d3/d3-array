import {sampleVariance} from "./variance.js";

export default function deviation(values, valueof) {
  return sampleVariance(values, valueof, true);
}
