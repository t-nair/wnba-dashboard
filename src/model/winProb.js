import coefs from './coefficients.json'

// Logistic regression inference: P(home wins)
export function predictWinProb({ scoreDiff, timeRemaining, netRatingDiff = 0, isHome = true }) {
  const logit =
    coefs.intercept +
    coefs.scoreDiff * scoreDiff +
    coefs.timeRemaining * timeRemaining +
    coefs.netRatingDiff * netRatingDiff +
    coefs.homeAdvantage * (isHome ? 1 : 0)

  const homeWinProb = 1 / (1 + Math.exp(-logit))
  return { home: Math.round(homeWinProb * 100), away: Math.round((1 - homeWinProb) * 100) }
}

// Minutes remaining given quarter and clock string "M:SS"
export function timeRemainingMins(quarter, clockStr) {
  const totalQuarters = 4
  const minsPerQ = 10
  let [m, s] = (clockStr ?? '0:00').split(':').map(Number)
  const secsLeft = m * 60 + (s || 0)
  const quartersLeft = Math.max(0, totalQuarters - quarter)
  return quartersLeft * minsPerQ + secsLeft / 60
}
