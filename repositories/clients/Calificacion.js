import context from "../../config/context/AppContext.js";
import GenericRepository from "../GenericRepository.js";

//handlers
import { HandRepositoriesAsync } from "../../utils/handlers/handlerAsync.js";

class Calificacion extends GenericRepository {
  constructor() {
    super(context.Calificacion);
  }

  ObtenerPedidosMasCalificados = HandRepositoriesAsync(async () => {
    const resultados = await super.findAll({
      attributes: ["pedidoId", [fn("COUNT", col("pedidoId")), "repetido"]],
      group: ["pedidoId"],
      order: [[fn("COUNT", col("pedidoId")), "DESC"]],
    });

    const pedidos = resultados.map((r) => r.toJSON());
    return pedidos;
  });
}

export default new Calificacion();
