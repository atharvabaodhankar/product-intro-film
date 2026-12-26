# Stillwater

On-call paging that stays quiet until it matters.

Stillwater watches your alerts, groups the ones that belong to the same problem, and pages one person:
whoever is on call for the service that is actually broken. Everything else waits for the morning.

## What it does

- **Groups.** Alerts that share a cause become one incident. Forty alerts from one database failover are one page, not forty.
- **Routes.** Each service has an owner and a rota. The page goes to the person on call for the failing service, by phone call, SMS or push.
- **Escalates.** If nobody acknowledges in five minutes (configurable per service), the next person on the rota is paged.
- **Stays quiet.** Alerts below a service's paging threshold are held and delivered as one digest at 09:00 local time.

What it does not do: it does not find the root cause, it does not fix anything, and it does not replace your monitoring. It decides who is woken up, and when.

## Send an alert

```sh
curl https://api.stillwater.example/v1/alerts \
  -H "Authorization: Bearer $STILLWATER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"service": "payments-db", "severity": "critical", "summary": "replica lag 94s"}'
```

```json
{ "incident": "inc_7f3a", "grouped_with": 39, "paged": "priya@acme.example" }
```

## Numbers we publish

Median time from first alert to page: 11 seconds. We do not publish any other figure.

Site: stillwater.example
