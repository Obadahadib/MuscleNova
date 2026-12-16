CREATE TABLE exercise_targets (
  exercise INTEGER NOT NULL REFERENCES catalog(id) ON DELETE CASCADE,
  muscle INTEGER NOT NULL REFERENCES catalog(id) ON DELETE RESTRICT,
  role TEXT NOT NULL CHECK(role IN ('primary','secondary','related')),
  PRIMARY KEY (exercise, muscle),
  CHECK (exercise <> muscle)
);
CREATE UNIQUE INDEX one_primary ON exercise_targets(exercise) WHERE role='primary';
CREATE INDEX by_muscle ON exercise_targets(muscle);
