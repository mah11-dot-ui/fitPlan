import type { FilterQuery, Model } from "mongoose";
import type { CatalogQuery } from "../validators/catalog.js";

export async function paginate<T>(model: Model<T>, query: CatalogQuery, filter: FilterQuery<T>, allowedSortFields: readonly string[]) {
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : "createdAt";
  const direction = query.sortOrder === "asc" ? 1 : -1;
  const skip = (query.page - 1) * query.limit;
  const [items, totalItems] = await Promise.all([
    model.find(filter).sort({ [sortBy]: direction }).skip(skip).limit(query.limit).lean().exec(),
    model.countDocuments(filter).exec(),
  ]);
  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      totalItems,
      totalPages: Math.ceil(totalItems / query.limit),
      hasNextPage: skip + items.length < totalItems,
      hasPreviousPage: query.page > 1,
    },
  };
}
