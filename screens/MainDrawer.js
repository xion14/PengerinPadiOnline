// MainDrawer.js
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import UserScreen from './UserScreen';
import AdminMenuScreen from './AdminMenuScreen';
import PetaniMenuScreen from './PetaniMenuScreen';

const Drawer = createDrawerNavigator();

export default function MainDrawer({ route }) {
  const { role } = route.params; // dapatkan role dari login (admin/petani/user)

  return (
    <Drawer.Navigator initialRouteName="UserScreen">
      {role === 'admin' && (
        <Drawer.Screen name="AdminMenu" component={AdminMenuScreen} />
      )}
      {role === 'petani' && (
        <Drawer.Screen name="PetaniMenu" component={PetaniMenuScreen} />
      )}
      <Drawer.Screen name="UserScreen" component={UserScreen} />
    </Drawer.Navigator>
  );
}
