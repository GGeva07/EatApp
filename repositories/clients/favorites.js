import context from "../../config/context/AppContext.js";
import GenericRepository from "../GenericRepository.js";

//handlers
import { HandRepositoriesAsync } from "../../utils/handlers/handlerAsync.js";
import { fn, col } from "sequelize";

class Favorites extends GenericRepository {
  constructor() {
    super(context.Favorito);
  }

  getIdFavorites = HandRepositoriesAsync(async () => {
    const favoritos = await super.findAll({
      attributes: ["comercioId", [fn("COUNT", col("comercioId")), "repetido"]],
      group: ["comercioId"],
      order: [[fn("COUNT", col("comercioId")), "DESC"]],
    });
    const comercios = favoritos.map((r) => r.toJSON());
    return favoritos;
  });

  getFavorites = HandRepositoriesAsync(async () => {
    const favs = await this.getIdFavorites();
    let comercios = [];
    for (let fav of favs) {
      const data = await context.Comercio.findOne({
        where: { id: fav.comercioId },
      });

      if (data) comercios.push(data.dataValues);
    }
    comercios.length = 3;
    return comercios;
  });
}
export default new Favorites();
