from django.core.management.base import BaseCommand
from api.models import CampusLocation, PathNode, PathEdge
import math


def haversine(lat1, lon1, lat2, lon2):
    R = 6371000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlam = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


class Command(BaseCommand):
    help = 'Seed IUB Campus with ROAD NETWORK for realistic path following'

    def handle(self, *args, **kwargs):
        CampusLocation.objects.all().delete()
        PathNode.objects.all().delete()
        PathEdge.objects.all().delete()

        # ========== YOUR EXACT POIs (PRESERVED) ==========
        pois = [
            ("Main Gate",                 "gate",       29.386064741061542, 71.7555531053674, "Main entrance"),
            ("Zero Point",                "landmark",   29.382547788266027, 71.756828660087, "Roundabout near main gate"),
            ("Main Parking",              "parking",    29.383963345703343, 71.7567650379856, "Main parking area"),
            ("Central Mosque",            "mosque",     29.377607648852702, 71.75531352705455, "University Central Mosque"),
            ("Khwaja Ghulam Fareed Auditorium", "auditorium", 29.379307283274642, 71.75691018912583, "Main auditorium"),
            ("Faculty of Education",       "department", 29.38015045158249, 71.76074082332477, "Faculty of Education"),
            ("Directorate of Engineering", "department", 29.379359934035367, 71.76071360749488, "Directorate of Engineering"),
            ("Department of English Literature", "department", 29.378466641817226, 71.75791037701657, "English Literature Dept"),
            ("Department of Media Study",  "department", 29.37851407345955, 71.76030537004657, "Media Studies Dept"),
            ("Faculty of Science",         "department", 29.377905365676096, 71.758944578511, "Faculty of Science"),
            ("Department of Public Health","department", 29.3780555666578, 71.76058660028873, "Public Health Dept"),
            ("Department of Chemistry",    "department", 29.37745476148264, 71.75913508933962, "Chemistry Dept"),
            ("VC Office, IUB",             "admin",      29.376640506723582, 71.75859077271848, "Vice Chancellor Office"),
            ("Faculty of Agriculture",     "department", 29.37675908793848, 71.76219233429389, "Agriculture Faculty"),
            ("BBA Department",             "department", 29.381023867772594, 71.7671515352504, "BBA Department"),
            ("Chief Warden Office",        "admin",      29.37990927550728, 71.75362671304467, "Warden office"),
            ("Aysha Hall",                 "hostel",     29.38103602561996, 71.75344345372693, "Girls hostel"),
            ("Football Playground",        "sports",     29.379081834965586, 71.75090516136494, "Football ground"),
            ("Sports Complex",             "sports",     29.378914581552653, 71.75262387734989, "Sports Complex"),
            ("Sports Gala Ground",         "sports",     29.377682979775162, 71.75251045954379, "Sports Gala"),
            ("Boys' Study Park",           "landmark",   29.377042636447072, 71.75213773689104, "Boys Study Park"),
            ("Ali Hall Boys Hostel",       "hostel",     29.376529046705397, 71.75156868415515, "Ali Hall Hostel"),
        ]

        # ========== ROAD NETWORK JUNCTIONS (path turns/intersections) ==========
        road_nodes = [
            # Main Road from Gate to Roundabout
            ("R01", 29.3855, 71.7558),
            ("R02", 29.3845, 71.7562),
            ("R03", 29.3835, 71.7566),
            ("R04", 29.3825, 71.7568),

            # Road to North (Auditorium, Education, Engineering)
            ("R05", 29.3805, 71.7570),
            ("R06", 29.3800, 71.7580),
            ("R07", 29.3798, 71.7590),
            ("R08", 29.3795, 71.7600),

            # Road to East (English, Science, Public Health)
            ("R09", 29.3785, 71.7575),
            ("R10", 29.3782, 71.7585),
            ("R11", 29.3780, 71.7595),
            ("R12", 29.3778, 71.7605),

            # Road to South (VC Office, Agriculture)
            ("R13", 29.3775, 71.7570),
            ("R14", 29.3770, 71.7580),
            ("R15", 29.3768, 71.7590),
            ("R16", 29.3766, 71.7600),

            # Road to West (Sports, Hostels)
            ("R17", 29.3795, 71.7550),
            ("R18", 29.3790, 71.7535),
            ("R19", 29.3785, 71.7525),
            ("R20", 29.3775, 71.7520),
            ("R21", 29.3768, 71.7515),
        ]

        # ========== CREATE ALL NODES ==========
        poi_nodes = {}
        path_nodes = {}

        # Create POI nodes
        for name, cat, lat, lon, desc in pois:
            obj = CampusLocation.objects.create(
                name=name, category=cat, latitude=lat, longitude=lon,
                description=desc, is_active=(cat != "junction")
            )
            poi_nodes[name] = obj
            node = PathNode.objects.create(latitude=lat, longitude=lon, is_intersection=False)
            path_nodes[name] = node

        # Create road network nodes
        for name, lat, lon in road_nodes:
            node = PathNode.objects.create(latitude=lat, longitude=lon, is_intersection=True)
            path_nodes[name] = node

        # ========== EDGES (ROAD NETWORK) ==========
        edges_data = [
            # Main Road (Gate → Zero Point → Roundabout area)
            ("Main Gate", "R01"),
            ("R01", "R02"),
            ("R02", "R03"),
            ("R03", "Zero Point"),
            ("Zero Point", "R04"),

            # From Roundabout to North
            ("R04", "R05"),
            ("R05", "R06"),
            ("R06", "R07"),
            ("R07", "R08"),
            ("R08", "Directorate of Engineering"),
            ("R08", "Faculty of Education"),
            ("R06", "Khwaja Ghulam Fareed Auditorium"),

            # From Roundabout to East
            ("R04", "R09"),
            ("R09", "R10"),
            ("R10", "R11"),
            ("R11", "R12"),
            ("R09", "Department of English Literature"),
            ("R10", "Faculty of Science"),
            ("R11", "Department of Public Health"),
            ("R12", "Department of Media Study"),
            ("R10", "Department of Chemistry"),

            # From Roundabout to South
            ("R04", "R13"),
            ("R13", "R14"),
            ("R14", "R15"),
            ("R15", "R16"),
            ("R14", "VC Office, IUB"),
            ("R16", "Faculty of Agriculture"),
            ("R16", "BBA Department"),

            # From Roundabout to West
            ("R04", "R17"),
            ("R17", "R18"),
            ("R18", "R19"),
            ("R19", "R20"),
            ("R20", "R21"),
            ("R18", "Sports Complex"),
            ("R18", "Football Playground"),
            ("R19", "Sports Gala Ground"),
            ("R20", "Boys' Study Park"),
            ("R21", "Ali Hall Boys Hostel"),
            ("R18", "Chief Warden Office"),
            ("R18", "Aysha Hall"),

            # Cross connections
            ("Main Parking", "R03"),
            ("Central Mosque", "R17"),
        ]

        edge_count = 0
        for name_a, name_b in edges_data:
            if name_a in path_nodes and name_b in path_nodes:
                a, b = path_nodes[name_a], path_nodes[name_b]
                dist = round(haversine(a.latitude, a.longitude, b.latitude, b.longitude), 2)
                PathEdge.objects.create(source=a, target=b, weight=dist)
                PathEdge.objects.create(source=b, target=a, weight=dist)
                edge_count += 2

        visible = sum(1 for _, c, *_ in pois if c != "junction")
        self.stdout.write(self.style.SUCCESS(
            f"Seeded {len(pois)} POIs ({visible} visible) + {len(road_nodes)} road nodes | {edge_count} edges | Route follows roads!"
        ))