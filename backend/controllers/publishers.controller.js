import asyncHandler from "../../utilityFunctions/asyncHandler.js";
import * as publishersRepository from "../repositories/publishers.repository.js";
import HTTPError from "../../errorhandling/HTTPError.js";
import UpdatePublisherDto from "../../dtos/updatePublisher.dto.js";

export const getAllPublishers = async (req, res) => {
  const query = req.query;

  const publishers = await publishersRepository.getAll(query);
  if (publishers) {
    res.status(200).json(publishers);
  } else {
    res.sendStatus(404);
  }
};

export const getSinglePublisher = async (req, res) => {
  const { id } = req.params;

  const publisher = await publishersRepository.getById(id);
  if (publisher) {
    return res.status(200).json(publisher);
  } else {
    res.sendStatus(404);
  }
};

export const createPublisher = asyncHandler(async (req, res) => {
  const body = req.body;

  const validatedBody = UpdatePublisherDto.parse(body);

  const publisher = await publishersRepository.create(validatedBody);

  if (publisher) {
    return res.status(200).json(publisher);
  }

  throw new HTTPError(404, "Couldn't create new Publisher");
});

export const updatePublisher = asyncHandler(async (req, res) => {
  const body = req.body;
  const id = req.params.id;

  const oldPublisher = publishersRepository.getById(id);

  if (!oldPublisher) {
    throw new HTTPError(404, "Publisher not found");
  }

  const publisherBody = UpdatePublisherDto.parse(body);

  const publisher = await publishersRepository.update(id, publisherBody);

  return res.status(200).json(publisher);
});

export const deletePublisher = async (req, res) => {
  const id = req.params.id;

  const publisher = await publishersRepository.deleteById(id);

  if (publisher) {
    res.status(204).send();
  } else {
    res.sendStatus(404);
  }
};

export const deletePublishers = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const publisher = await publishersRepository.deleteById(id);

    if (!publisher) {
      throw new HTTPError(404, "Publisher not found");
    }

    return res.status(204).send();
  } catch (error) {
    if (error.code === "23503") {
      throw new HTTPError(
        409,
        "Cannot delete publisher because it still has movies associated with it",
      );
    }

    throw error;
  }
});
