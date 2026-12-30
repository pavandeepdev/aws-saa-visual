import { RoutingLab } from './Routing.tsx'

export const ManyAnswers = () => <RoutingLab policies={['simple', 'weighted', 'multivalue']} hint="Break Virginia and compare the three policies. Which one still sends people there?" start="ny" />
export const Stopwatch = () => <RoutingLab policies={['latency']} hint="Move the visitor around the world. Then break the fastest site." start="ct" />
export const AllPolicies = () => <RoutingLab policies={['geolocation', 'geoproximity', 'ip', 'latency', 'weighted', 'failover', 'multivalue', 'simple']} hint="All eight policies. Try Sydney with geolocation and then with geoproximity." start="sy" />
