import favorites from "../../repositories/clients/favorites.js";
import { StoreRepository, ClientRepository } from "../../repositories/index.js";

//handlers
import { HandControllersAsync } from "../../utils/handlers/handlerAsync.js";
import { HandError } from "../../utils/handlers/handlerError.js";

export const index = HandControllersAsync(async (req, res) => {
  const { user } = req.session;

  if (!user || user.role !== "client") {
    req.flash("errors", "No tienes permisos para estar aquí");
    return res.redirect("/");
  }
  const data = await ClientRepository.clientRepository.findOne({
    where: { userId: user.id },
  });

  const cliente = data.dataValues;

  const dataFav = await ClientRepository.clientRepository.getFavoritos(
    cliente.id
  );

  const favoritos = dataFav.map((fav) => fav.dataValues);

  if (!favoritos) HandError(404, "No tienes comercios favoritos agregados!");

  res.render("clientViews/favorites/index", {
    user: cliente,
    title: "Comercios Favoritos",
    favoritos,
    hasFavoritos: favoritos.length > 0,
  });
});

export const addFavorite = HandControllersAsync(async (req, res) => {
  const { user } = req.session;

  if (!user || user.role !== "client") {
    req.flash("errors", "No tienes permisos para estar aquí");
    return res.redirect("/");
  }

  const { userId, businessId, vista, tipo } = req.body;

  "tipo :>> ", tipo;
  "businessId :>> ", businessId;
  "userId :>> ", userId;
  try {
    const comercio = await StoreRepository.StoreRepository.findById(businessId);

    if (vista === "home") {
      const cliente = await ClientRepository.clientRepository.findOne({
        where: { userId: userId },
      });

      const favorito = await favorites.findOne({
        where: { clienteId: cliente.id, comercioId: businessId },
      });

      if (favorito) {
        req.flash(
          "errors",
          `El comercio ${comercio.name} ya esta en tu lista de favoritos`
        );

        return res.redirect("/client/home");
      }
      await ClientRepository.clientRepository.addFavorite(
        cliente.id,
        businessId
      );

      req.flash(
        "success",
        `El comercio ${comercio.name} se ha añadido a tu lista de favoritos`
      );

      return res.redirect("/client/home");
    } else {
      const favorito = await favorites.findOne({
        where: { clienteId: userId, comercioId: businessId },
      });

      if (favorito) {
        req.flash(
          "errors",
          `El comercio ${comercio.name} ya esta en tu lista de favoritos`
        );

        return res.redirect(`/client/storesList?Type=${tipo}`);
      }
      await ClientRepository.clientRepository.addFavorite(userId, businessId);
      req.flash(
        "success",
        `El comercio ${comercio.name} se ha añadido a tu lista de favoritos`
      );

      return res.redirect(`/client/storesList?Type=${tipo}`);
    }
  } catch (error) {
    req.flash("errors", error.message || "Hubo un error agregando el favorito");
    return res.redirect("/client/favorites/home");
  }
});

export const removeFavorite = HandControllersAsync(async (req, res) => {
  const { user } = req.session;

  if (!user || user.role !== "client") {
    req.flash("errors", "No tienes permisos para estar aquí");
    return res.redirect("/");
  }
  const { userId, businessId } = req.body;

  const eliminado = await ClientRepository.clientRepository.deleteFavorite(
    userId,
    businessId
  );

  const comercio = await StoreRepository.StoreRepository.findById(businessId);

  if (!eliminado) {
    HandError(
      "500",
      `Hubo un error tratando de eliminar ${comercio.name} de favoritos`
    );
  }

  req.flash("success", `El comercio ${comercio.name} fue removido`);

  res.redirect("/client/favorites/home");
});
