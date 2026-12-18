# herd-health-api demo

## 1. Nested read, 3 SELECTs total (DataLoader)

```graphql
query Overview {
  farms(limit: 10) {
    name
    animals(limit: 5) {
      tag
      readings(limit: 3) {
        temperature
        recordedAt
      }
    }
  }
}
```

## 2. Animal -> farm and animal -> readings

```graphql
query AnimalDetails {
  animal(id: 3) {
    tag
    farm {
      name
    }
    readings(limit: 3) {
      temperature
      recordedAt
    }
  }
}
```

## 3. Different limits, one readings SELECT per limit

```graphql
query CompareLimits {
  animal(id: 1) {
    tag
    latest: readings(limit: 1) {
      temperature
    }
    lastFive: readings(limit: 5) {
      temperature
    }
  }
}
```

## 4. First run: inserted 2, unknown [999]. Second run: inserted 0

```graphql
mutation IngestBatch {
  ingestReadings(
    readings: [
      { animalId: 2, temperature: 38.6, activity: 22, recordedAt: "2026-12-18T09:00:00Z" }
      { animalId: 3, temperature: 39.7, activity: 5, recordedAt: "2026-12-18T09:00:00Z" }
      { animalId: 999, temperature: 38.5, activity: 10, recordedAt: "2026-12-18T09:00:00Z" }
    ]
  ) {
    received
    inserted
    unknownAnimalIds
  }
}
```

## 5. New readings are there

```graphql
query AfterIngest {
  a2: animal(id: 2) {
    tag
    readings(limit: 2) {
      temperature
      recordedAt
    }
  }
  a3: animal(id: 3) {
    tag
    readings(limit: 2) {
      temperature
      recordedAt
    }
  }
}
```
