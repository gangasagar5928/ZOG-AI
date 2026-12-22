# Contributing to ZOG-AI (RadZero)

Contributions to fault-injection simulation, recovery tiers, ADCS modeling, telemetry, and tests are welcome.

## Local Setup

Prerequisites: Python 3.10+.

```bash
git clone https://github.com/gangasagar5928/ZOG-AI.git
cd ZOG-AI
pip install -r requirements.txt
```

## Verification Before PR

Run the test suite under `tests/` and demo entrypoint:

```bash
python -m unittest discover -s tests
python run_demo.py
```

Key test modules:
- `tests/test_adcs_model.py` — ADCS control model
- `tests/test_ieee754_injector.py` — floating-point fault injection
- `tests/test_rwlock.py` — read-write lock concurrency
- `tests/test_failsafe_fallbacks.py`, `tests/test_safe_hold.py`, `tests/test_recovery.py` — fault tolerance
- `tests/test_tier1.py`, `tests/test_tier2.py`, `tests/test_tier3.py` — tiered recovery checks
- `tests/test_telemetry.py`, `tests/test_end_to_end.py` — telemetry & end-to-end validation

## Guidelines

1. Preserve deterministic fault-injection behavior and add tests for any new recovery or fallback path.
2. Keep benchmark outputs (`benchmark_results.json`, `benchmark_trials.csv`) reproducible.
3. Keep PRs focused and ensure the full `tests/` suite passes before opening a PR against `main`.
