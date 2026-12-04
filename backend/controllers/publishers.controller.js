import * as publishersRepository from "../repositories/publishers.repository.js";

export const getAllPublishers = async (req, res) => {
  const publishers = await publishersRepository.getAll();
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

export const createPublisher = async (req, res) => {
  const body = req.body;

  const publisher = await publishersRepository.create(body);

  if (publisher) {
    return res.status(200).json(publisher);
  } else {
    res.sendStatus(404);
  }
};

export const updatePublisher = async (req, res) => {
  const body = req.body;
  const { id } = req.params;

  const publisher = await publishersRepository.update(id, body);
  if (!publisher) {
    return res.sendStatus(404);
  }

  return res.status(200).json(publisher);
};

export const deletePublisher = async (req, res) => {
  const id = req.params.id;

  const publisher = await publishersRepository.deleteById(id);

  if (publisher) {
    res.status(204).send();
  } else {
    res.sendStatus(404);
  }
};
