import { ConfigurationError } from "../errors";
import {
  type BatchRating,
  type EntityRating,
  type RatingAggregate,
  type RatingSummary,
  SPECS,
  type WithMeta,
} from "../models";
import type { CallOptions } from "../options";
import type { Transport } from "../transport";
import type { EntitiesService } from "./entities";
import { Service } from "./service";

/** ratings.query: the summaries of many external ids at once (a listing page). */
export interface QueryRatingsParams {
  entityType: string;
  externalIds: string[];
}

/** ratings.aggregate: one entity type only, or one group per type. Both are optional. */
export interface AggregateRatingsParams {
  /** Only entities of this type, for example "product". */
  entityType?: string;
  /** "entity_type" adds one group per entity type to the answer (at most 100 types). */
  groupBy?: "entity_type";
}

/** Rating summaries of published reviews. */
export class RatingsService extends Service {
  constructor(
    transport: Transport,
    private readonly entities: EntitiesService,
  ) {
    super(transport);
  }

  forEntity(entityId: string, options?: CallOptions): Promise<WithMeta<EntityRating>> {
    return this.one("getEntityRating", [entityId], {}, options, SPECS.EntityRating);
  }

  /** One summary per external id, in request order; unknown ids answer zeros. */
  query(params: QueryRatingsParams, options?: CallOptions): Promise<BatchRating[]> {
    return this.many("queryRatings", [], params, options, SPECS.BatchRating);
  }

  /**
   * The namespace rating aggregate: one summary over every entity of a namespace, such as a
   * store's products. Needs server >= 1.3.0 and a namespace: the client's default, or
   * `CallOptions.namespace` per call (one client can serve many stores). Without one, or with
   * "global", it throws ConfigurationError and sends nothing. The cost grows with the namespace's
   * entity count: cache each answer for up to 60 s and revalidate with `ifNoneMatch`, which
   * throws NotModifiedError when nothing changed.
   */
  async aggregate(
    params: AggregateRatingsParams = {},
    options?: CallOptions,
  ): Promise<WithMeta<RatingAggregate>> {
    if (params.groupBy !== undefined && params.groupBy !== "entity_type") {
      throw new ConfigurationError(
        `octoreview: ratings.aggregate takes groupBy "entity_type" only, not ${JSON.stringify(params.groupBy)}`,
      );
    }
    return this.one("getRatingAggregate", [], params, options, SPECS.RatingAggregate);
  }

  /**
   * The summary of {entityType, externalId} without knowing the entity id (the ratingsByKey
   * helper; it composes entities.lookup). An entity that does not exist yet throws ApiError with
   * status 404 and code `not_found` (`ErrorCode.NOT_FOUND`); `query` answers zeros for it instead.
   */
  async get(entityType: string, externalId: string, options?: CallOptions): Promise<RatingSummary> {
    return (await this.entities.lookup(entityType, externalId, options)).rating;
  }
}
