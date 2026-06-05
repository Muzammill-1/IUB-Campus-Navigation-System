import heapq
from .models import PathNode, PathEdge


def build_graph():
    """Build adjacency list from PathEdge model"""
    nodes = PathNode.objects.all()
    edges = PathEdge.objects.all()

    graph = {}
    for node in nodes:
        graph[node.id] = []

    for edge in edges:
        graph[edge.source.id].append((edge.target.id, edge.weight))

    return graph


def find_shortest_path(start_node_id, end_node_id):
    """Dijkstra's algorithm to find shortest path"""
    graph = build_graph()

    if start_node_id not in graph or end_node_id not in graph:
        return None

    distances = {node: float('inf') for node in graph}
    distances[start_node_id] = 0
    previous = {node: None for node in graph}
    pq = [(0, start_node_id)]

    while pq:
        current_distance, current_node = heapq.heappop(pq)

        if current_node == end_node_id:
            break

        if current_distance > distances[current_node]:
            continue

        for neighbor, weight in graph.get(current_node, []):
            distance = current_distance + weight

            if distance < distances[neighbor]:
                distances[neighbor] = distance
                previous[neighbor] = current_node
                heapq.heappush(pq, (distance, neighbor))

    if distances[end_node_id] == float('inf'):
        return None

    # Reconstruct path
    path = []
    current = end_node_id
    while current is not None:
        node = PathNode.objects.get(id=current)
        path.append({
            'id': node.id,
            'latitude': node.latitude,
            'longitude': node.longitude
        })
        current = previous[current]

    path.reverse()
    return path