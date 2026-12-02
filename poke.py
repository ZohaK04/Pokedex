class Pokemon:
  def __init__(self, entry, name, types, description, is_caught):
    self.entry = entry
    self.name = name 
    self.types = types
    self.description = description
    self.is_caught = is_caught

  def speak(self):
    print(self.name + ' ' + self.name)
  
  def display_details(self):
    print('Entry number: ' + str(self.entry))
    print('Name: ' + self.name)
    print('Type: ' + ', '.join(self.types))
    print('Description: ' + self.description)
    if self.is_caught:
      print("This Pokémon has already been caught!")
    else:
      print("This Pokémon hasn't been caught yet!")

pokemon446 = Pokemon(446, 'Munchlax', ['Normal'], 'It needs to consume its own weight in food every day. As far as flavor is concerned, it’s indifferent.', False)
pokemon959 = Pokemon(959, 'Tinkaton', ['Fairy', 'Steel'], 'This intelligent Pokémon has a very daring disposition. It knocks rocks into the sky with its hammer, aiming for flying Corviknight.', True)
pokemon623 = Pokemon(623, 'Golurk', ['Ground', 'Ghost'], 'Golurk were created by ancient people to protect both people and Pokémon. They run on a mysterious energy.', True)

pokemon446.display_details()
print()
pokemon959.speak()
pokemon959.display_details()
print()
pokemon623.display_details()
