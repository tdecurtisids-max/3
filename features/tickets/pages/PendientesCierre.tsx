import { useApp } from "@/context/AppContext";
import { Layout } from "@/components/Layout";
import { Link } from "react-router-dom";

const PendingClosureTickets = () => {
  const { tickets } = useApp();

  // Estado nuevo: en revisión = pendiente de cierre por analista
  const pending = tickets.filter(t => t.status === "en_revision");

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-xl font-bold mb-4">
          Tickets pendientes de cierre final
        </h1>

        {pending.length === 0 ? (
          <p className="text-muted-foreground">
            No hay tickets pendientes de cierre
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map(t => (
              <Link
                key={t.id}
                to={`/tickets/${t.id}`}
                className="block border rounded-xl p-3 hover:bg-muted"
              >
                <div className="flex justify-between">
                  <span className="font-mono">#{t.numero || t.id}</span>
                  <span className="text-sm text-muted-foreground">
                    {t.camera?.codigo}
                  </span>
                </div>

                <p className="text-sm mt-1">{t.problemDescription}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PendingClosureTickets;
