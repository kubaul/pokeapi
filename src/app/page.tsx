export default function Home() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>Pokedex API</h1>
      <p>Available endpoints:</p>
      <ul>
        <li><code>POST /api/auth/register</code> - Register new user</li>
        <li><code>POST /api/auth/login</code> - Login and get JWT</li>
        <li><code>GET /api/auth/me</code> - Get current user (requires JWT)</li>
        <li><code>GET /api/pokemon</code> - List all Pokemon</li>
        <li><code>GET /api/pokemon/[id]</code> - Get Pokemon details</li>
        <li><code>GET /api/pokedex</code> - Get caught Pokemon (requires JWT)</li>
        <li><code>POST /api/pokedex</code> - Add Pokemon to Pokedex (requires JWT)</li>
        <li><code>DELETE /api/pokedex/[pokemonId]</code> - Remove from Pokedex (requires JWT)</li>
      </ul>
    </main>
  );
}
