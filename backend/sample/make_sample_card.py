"""Build sample-rate-card.xlsx: a made-up rate card for demos and fresh installs.

Every price in it is invented. It only follows the format the app reads
(sheets "COUNTRY MAPPING" and "MASTER RATE"), so the portal has data to show on first start.

Run from this folder:  python make_sample_card.py
"""
import os

import pandas as pd

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sample-rate-card.xlsx")

# (key, carrier code, service name, price multiplier, zone label per zone number)
SERVICES = [
    ("DHL-EXPRESS", "DHL", "DHL Express Worldwide", 1.00, {1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6"}),
    ("FDX-IP", "FDX", "FedEx International Priority", 0.96, {1: "U", 2: "V", 3: "W", 4: "X", 5: "Y", 6: "Z"}),
    ("UPS-SAVER", "UPS", "UPS Worldwide Express Saver", 1.04, {1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6"}),
]

# Destination -> zone number (1 = nearest, 6 = furthest)
COUNTRIES = {
    "Singapore": 1,
    "Brunei": 1,
    "Thailand": 2,
    "Indonesia": 2,
    "Philippines": 2,
    "Vietnam": 2,
    "Hong Kong": 3,
    "China": 3,
    "Japan": 4,
    "South Korea": 4,
    "India": 4,
    "Australia": 5,
    "United Kingdom": 6,
    "Germany": 6,
    "United States": 6,
}

# Price of the 0.5 kg break and of each extra 0.5 kg, per zone (MYR, invented)
FIRST_HALF_KG = {1: 58, 2: 72, 3: 80, 4: 95, 5: 110, 6: 128}
EXTRA_HALF_KG = {1: 9.5, 2: 12.0, 3: 13.5, 4: 17.0, 5: 20.0, 6: 24.5}

BREAKS = [x / 2 for x in range(1, 41)]  # 0.5 kg to 20 kg, per shipment
# Per-kg bands above 20 kg. Each band is a little cheaper per kg, but never so much cheaper
# that a heavier parcel costs less than a lighter one.
BANDS = [(20.5, 44, 1.00), (45, 70, 0.985), (71, 99999, 0.99)]


def main() -> None:
    mapping, rates = [], []
    for key, carrier, name, factor, labels in SERVICES:
        for country, zone in COUNTRIES.items():
            mapping.append([country, carrier, key, name, labels[zone], "GENERIC"])

        for zone, label in labels.items():
            price = lambda kg: round((FIRST_HALF_KG[zone] + EXTRA_HALF_KG[zone] * (kg / 0.5 - 1)) * factor, 2)
            for kg in BREAKS:
                rates.append([key, label, "GENERIC", "Pkg", "Per Shipment", kg, kg, price(kg)])
            per_kg = round(price(20) / 20 * 1.02, 2)
            for w_from, w_to, cheaper in BANDS:
                per_kg = round(per_kg * cheaper, 2)
                rates.append([key, label, "GENERIC", "Pkg", "Per KG", w_from, w_to, per_kg])

    with pd.ExcelWriter(OUT, engine="openpyxl") as writer:
        pd.DataFrame(
            mapping, columns=["CountryOption", "Carrier", "ServiceKey", "ServiceName", "RateZone", "RateScope"]
        ).to_excel(writer, sheet_name="COUNTRY MAPPING", index=False)
        pd.DataFrame(
            rates, columns=["ServiceKey", "ZoneCode", "RateScope", "Container", "RateType", "WeightFrom", "WeightTo", "RateMYR"]
        ).to_excel(writer, sheet_name="MASTER RATE", index=False)
    print(f"Wrote {OUT}: {len(mapping)} mapping rows, {len(rates)} rate rows")


if __name__ == "__main__":
    main()
